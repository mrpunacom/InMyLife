"""Cut scanned template sheets into one clean ink mask per character.
Usage: python3 extract.py out_dir sheet1.jpg [sheet2.jpg ...]   (sheet N = Nth file; PDFs: convert with pdftoppm first)"""
import sys, os, json
import cv2, numpy as np
from layout import *

W_PX, H_PX = round(PAGE_W * PX), round(PAGE_H * PX)

def find_marks(gray):
    h, w = gray.shape
    _, bw = cv2.threshold(cv2.GaussianBlur(gray, (5, 5), 0), 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    cnts, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    side = MARK * PX * (w / (PAGE_W * PX))
    cand = []
    for c in cnts:
        x, y, cw, ch = cv2.boundingRect(c)
        if 0.6 * side < cw < 1.5 * side and 0.6 * side < ch < 1.5 * side and cv2.contourArea(c) > 0.6 * cw * ch:
            cand.append((x + cw / 2, y + ch / 2))
    corners = [(0, 0), (w, 0), (0, h), (w, h)]
    pts = []
    for cx, cy in corners:
        if not cand: raise SystemExit('Could not find the four black corner squares. Is the whole sheet in the scan?')
        pts.append(min(cand, key=lambda p: (p[0] - cx) ** 2 + (p[1] - cy) ** 2))
    return np.array(pts, dtype=np.float32)

def rectify(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    src = find_marks(gray)
    dst = np.array([(x * PX, y * PX) for x, y in MARK_CENTRES], dtype=np.float32)
    M = cv2.getPerspectiveTransform(src, dst)
    return cv2.warpPerspective(img, M, (W_PX, H_PX), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))

def ink_mask(gray):
    # even out lighting, then keep only dark pen strokes (the blue guides are far lighter)
    bg = cv2.GaussianBlur(gray, (0, 0), 25)
    norm = np.clip(gray.astype(np.float32) / np.maximum(bg, 1) * 255, 0, 255).astype(np.uint8)
    return (norm < 140).astype(np.uint8)

def main(out, sheets):
    os.makedirs(out, exist_ok=True)
    meta = []
    for n, path in enumerate(sheets, 1):
        img = cv2.imread(path)
        if img is None: raise SystemExit(f'cannot read {path}')
        page = rectify(img)
        gray = cv2.cvtColor(page, cv2.COLOR_BGR2GRAY)
        mask = ink_mask(gray)
        for i, ch in enumerate(PAGES[n]):
            x, y, w, h = zone_rect(i)
            inset = 1.0
            x0, y0 = round((x + inset) * PX), round(y * PX)
            x1, y1 = round((x + w - inset) * PX), round((y + h - 0.6) * PX)
            m = mask[y0:y1, x0:x1].copy()
            # drop specks
            nlab, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
            for k in range(1, nlab):
                if stats[k, cv2.CC_STAT_AREA] < 0.35 * PX * PX / 4: m[lab == k] = 0
            if m.sum() == 0:
                meta.append(dict(char=ch, sheet=n, index=i, file=None)); continue
            name = f'{n:02d}_{i:03d}.png'
            cv2.imwrite(os.path.join(out, name), (1 - m) * 255)
            # baseline position inside the crop, in pixels
            base_px = (y + BASELINE) * PX - y0
            meta.append(dict(char=ch, sheet=n, index=i, file=name, baseline=float(base_px), left=float(x0)))
    json.dump(meta, open(os.path.join(out, 'glyphs.json'), 'w'), ensure_ascii=False, indent=1)
    empty = [m['char'] for m in meta if not m['file']]
    print(f'{len(meta) - len(empty)} characters found; empty: {"".join(empty) or "none"}')

if __name__ == '__main__':
    if len(sys.argv) < 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2:])
