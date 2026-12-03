"""Shared geometry for the handwriting template, so the sheet we print and the extractor agree."""
import string
DPI = 300
PX = DPI / 25.4            # pixels per mm
PAGE_W, PAGE_H = 210.0, 297.0
MARK = 7.0                 # registration square size (mm)
MARK_INSET = 11.0          # distance from page edge to mark centre (mm)
MARK_CENTRES = [(MARK_INSET, MARK_INSET), (PAGE_W - MARK_INSET, MARK_INSET),
                (MARK_INSET, PAGE_H - MARK_INSET), (PAGE_W - MARK_INSET, PAGE_H - MARK_INSET)]
GRID_X, GRID_Y = 14.0, 24.0
COLS, ROWS = 8, 11
CELL_W, CELL_H = 22.75, 23.5
LABEL_H = 5.0              # label strip at the top of each cell
ZONE_H = CELL_H - LABEL_H  # writing zone height
# guide lines, mm from the top of the writing zone
ASCENDER, XHEIGHT, BASELINE, DESCENDER = 2.5, 8.0, 13.0, 17.5
XH_MM = BASELINE - XHEIGHT  # x-height in mm (5.0)

LOWER = string.ascii_lowercase
UPPER = string.ascii_uppercase
DIGITS = string.digits
PUNCT = list(".,;:!?'\"-()&/@") + ["’", "“", "”"]
SPARE1 = list("eatonisrhdl") [:9]
PAGES = {
    1: list(LOWER) + list(UPPER) + list(DIGITS) + PUNCT + SPARE1,
    2: list(LOWER) + list(UPPER) + list(DIGITS) + list(".,'?!-"),
}

def cell_origin(i):
    """Top-left of cell number i (row-major), in mm."""
    r, c = divmod(i, COLS)
    return GRID_X + c * CELL_W, GRID_Y + r * CELL_H

def zone_rect(i):
    x, y = cell_origin(i)
    return x, y + LABEL_H, CELL_W, ZONE_H
