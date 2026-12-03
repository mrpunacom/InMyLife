"""Print-ready handwriting template sheets (A4 PDF). Usage: python3 make_template.py [out.pdf]"""
import sys
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import Color, black
from layout import *

PALE = Color(0.62, 0.80, 0.90)    # guide lines: pale blue, vanish when the scan is thresholded
PALER = Color(0.80, 0.90, 0.95)
GREY = Color(0.45, 0.45, 0.45)

def build(path):
    c = canvas.Canvas(path, pagesize=(PAGE_W * mm, PAGE_H * mm))
    for pg, chars in PAGES.items():
        # registration marks
        c.setFillColor(black)
        for cx, cy in MARK_CENTRES:
            c.rect((cx - MARK / 2) * mm, (PAGE_H - cy - MARK / 2) * mm, MARK * mm, MARK * mm, stroke=0, fill=1)
        c.setFillColor(GREY); c.setFont('Helvetica', 9)
        c.drawString((GRID_X + 8) * mm, (PAGE_H - 16) * mm, f'IN MY LIFE: handwriting sheet {pg} of {len(PAGES)}')
        c.setFont('Helvetica', 7.5)
        c.drawString((GRID_X + 8) * mm, (PAGE_H - 20) * mm, 'Use a black pen. Write each character once, sitting on the blue baseline, between the guide lines.')
        for i in range(COLS * ROWS):
            x, y = cell_origin(i)
            top = PAGE_H - y
            c.setStrokeColor(PALER); c.setLineWidth(0.4)
            c.rect(x * mm, (top - CELL_H) * mm, CELL_W * mm, CELL_H * mm, stroke=1, fill=0)
            if i >= len(chars):
                continue
            ch = chars[i]
            c.setFillColor(GREY); c.setFont('Helvetica', 7)
            c.drawString((x + 1.5) * mm, (top - 3.6) * mm, ch if ch.isascii() else {'’': "right ' ", '“': 'left "', '”': 'right "'}[ch])
            zy = y + LABEL_H
            for off, col, w in ((ASCENDER, PALER, 0.3), (XHEIGHT, PALE, 0.3), (BASELINE, PALE, 0.5), (DESCENDER, PALER, 0.3)):
                c.setStrokeColor(col); c.setLineWidth(w)
                yy = (PAGE_H - (zy + off)) * mm
                c.line((x + 1) * mm, yy, (x + CELL_W - 1) * mm, yy)
        c.showPage()
    c.save()

if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else 'handwriting_template.pdf')
    print('template written')
