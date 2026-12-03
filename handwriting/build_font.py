"""Turn extracted glyph masks into a font. Usage: python3 build_font.py glyph_dir out_basename [Family Name]"""
import sys, json, os
import cv2, numpy as np, potrace
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from layout import *

UPM = 1000
XH_UNITS = 500                      # x-height of the finished font
S = XH_UNITS / (XH_MM * PX)         # font units per scan pixel
SB = 18                             # side bearing, units
SPACE = 260

def gname(ch, alt):
    base = f'uni{ord(ch):04X}'
    return base if alt == 0 else f'{base}.alt{alt}'

def trace(mask_png, baseline_px):
    img = cv2.imread(mask_png, cv2.IMREAD_GRAYSCALE)
    ink = img < 128
    ys, xs = np.nonzero(ink)
    left, right = xs.min(), xs.max()
    bm = potrace.Bitmap(~ink)   # potracer treats False as filled
    plist = bm.trace(turdsize=3, alphamax=1.0, opticurve=True, opttolerance=0.25)
    pen = TTGlyphPen(None)
    cu = Cu2QuPen(pen, max_err=1.5, reverse_direction=True)
    tx = lambda p: ((p.x - left) * S + SB, (baseline_px - p.y) * S)
    for curve in plist:
        cu.moveTo(tx(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                cu.lineTo(tx(seg.c)); cu.lineTo(tx(seg.end_point))
            else:
                cu.curveTo(tx(seg.c1), tx(seg.c2), tx(seg.end_point))
        cu.closePath()
    width = int(round((right - left) * S)) + 2 * SB
    return pen.glyph(), width

def main(gdir, out, family='In My Life Hand'):
    meta = json.load(open(os.path.join(gdir, 'glyphs.json')))
    seen, glyphs, adv, cmap = {}, {}, {}, {}
    order = ['.notdef', 'space']
    glyphs['.notdef'] = TTGlyphPen(None).glyph(); adv['.notdef'] = 500
    glyphs['space'] = TTGlyphPen(None).glyph(); adv['space'] = SPACE
    cmap[32] = 'space'
    alts = {}
    for m in meta:
        if not m['file']: continue
        ch = m['char']
        k = seen.get(ch, 0); seen[ch] = k + 1
        g, w = trace(os.path.join(gdir, m['file']), m['baseline'])
        name = gname(ch, k)
        glyphs[name] = g; adv[name] = w; order.append(name)
        if k == 0: cmap[ord(ch)] = name
        else: alts.setdefault(gname(ch, 0), []).append(name)
    # swap straight quotes for the curly ones when the writer only supplied curly
    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n: (adv[n], glyphs[n].xMin if hasattr(glyphs[n], 'xMin') and glyphs[n].numberOfContours else 0) for n in order})
    fb.setupHorizontalHeader(ascent=800, descent=-300)
    fb.setupNameTable({'familyName': family, 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=800, sTypoDescender=-300, usWinAscent=900, usWinDescent=350, sxHeight=XH_UNITS, sCapHeight=720)
    fb.setupPost()
    # alternate forms: swap a character's variants in turn so repeated letters never look identical
    if alts:
        fea = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;']
        for i, (base, names) in enumerate(sorted(alts.items())):
            fea.append(f'@base{i} = [{base}];')
        fea.append('feature calt {')
        allbase = ' '.join(sorted(alts.keys()))
        fea.append(f'  @ALLBASE = [{allbase}];')
        for base, names in sorted(alts.items()):
            fea.append(f'  sub @ALLBASE {base}\' by {names[0]};')
        fea.append('} calt;')
        fb.addOpenTypeFeatures('\n'.join(fea))
    fb.save(out + '.ttf')
    from fontTools.ttLib import TTFont
    f = TTFont(out + '.ttf'); f.flavor = 'woff2'; f.save(out + '.woff2')
    print(f'font written: {out}.ttf / .woff2  ({len(cmap)-1} characters, {sum(len(v) for v in alts.values())} alternates)')

if __name__ == '__main__':
    if len(sys.argv) < 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2], *sys.argv[3:4])
