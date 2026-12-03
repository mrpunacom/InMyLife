# Handwriting font pipeline

Turns one person's handwriting into a font, using only code in this repo (nothing is sent to a third party).

1. **Print the template** (2 A4 sheets): `python3 make_template.py handwriting_template.pdf`
   Sheet 1 has every letter, digit and common punctuation mark. Sheet 2 has a second copy of letters and digits, which becomes alternate forms so repeated letters don't look identical.
2. **She writes** each character once in a cell, in black pen, sitting on the blue baseline.
3. **Scan or photograph** each sheet flat, with all four black corner squares in view. Phone photos are fine; crooked is fine.
4. **Read the scans:** `python3 extract.py glyphs/ sheet1.jpg sheet2.jpg` (straightens each sheet using the corner squares, removes the blue guides, cuts out each character).
5. **Build the font:** `python3 build_font.py glyphs/ out/TheirName "Their Name Hand"` writes `.ttf` and `.woff2`.

`simulate.py` fakes a filled-in phone scan from any handwriting-style font, so the whole pipeline can be tested without a real sheet. `example_output_simulated.png` is the result of that test (simulated, not a real person's handwriting).

Requires: Python, `opencv-python`, `numpy`, `fonttools`, `brotli`, `potracer`, `reportlab`, `Pillow`, and `pdftoppm` (poppler) for the test.

Known limits (v1): letter spacing is a fixed side bearing, so some pairs sit a little loose or tight; no kerning yet. Ligatures and per-word variation are not done. Characters outside the template (accents, symbols) are missing.
