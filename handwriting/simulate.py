"""Self-test: fake a filled-in, slightly skewed phone scan of the template using a handwriting-style font."""
import random, subprocess, sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from layout import *

random.seed(7); np.random.seed(7)
src = sys.argv[1]            # woff2 or ttf handwriting-style font
ttf = '/tmp/sim_font.ttf'
f = TTFont(src); f.flavor = None; f.save(ttf)
probe = ImageFont.truetype(ttf, 200)
xb = probe.getbbox('x', anchor='ls'); xh_ratio = -xb[1] / 200
size = int(XH_MM * PX / xh_ratio)

subprocess.run(['python3', 'make_template.py', '/tmp/tpl.pdf'], check=True)
subprocess.run(['pdftoppm', '-r', str(DPI), '-png', '/tmp/tpl.pdf', '/tmp/tplbig'], check=True)
for pg, chars in PAGES.items():
    im = Image.open(f'/tmp/tplbig-{pg}.png').convert('RGB')
    d = ImageDraw.Draw(im)
    for i, ch in enumerate(chars):
        x, y, w, h = zone_rect(i)
        font = ImageFont.truetype(ttf, int(size * random.uniform(0.94, 1.06)))
        gx = (x + 3.0 + random.uniform(-0.8, 1.2)) * PX
        gy = (y + BASELINE + random.uniform(-0.3, 0.3)) * PX
        d.text((gx, gy), ch, font=font, fill=(25, 25, 35), anchor='ls')
    a = np.array(im)
    h, w = a.shape[:2]
    jit = lambda: random.uniform(-0.012, 0.012)
    src_pts = np.float32([[0, 0], [w, 0], [0, h], [w, h]])
    dst_pts = np.float32([[w * (0.03 + jit()), h * (0.02 + jit())], [w * (0.97 + jit()), h * (0.035 + jit())],
                          [w * (0.02 + jit()), h * (0.975 + jit())], [w * (0.965 + jit()), h * (0.985 + jit())]])
    M = cv2.getPerspectiveTransform(src_pts, dst_pts)
    out = cv2.warpPerspective(a, M, (w, h), borderValue=(205, 200, 195))
    grad = np.linspace(0.93, 1.0, w)[None, :, None]
    out = (out * grad).astype(np.float32) + np.random.normal(0, 4, out.shape)
    out = cv2.GaussianBlur(np.clip(out, 0, 255).astype(np.uint8), (0, 0), 1.0)
    out = cv2.resize(out, (int(w * 0.8), int(h * 0.8)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'/tmp/scan{pg}.jpg', cv2.cvtColor(out, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 82])
print('simulated scans written')
