# In My Life style guide

A life story book and its website. The feel is a well-loved picture book at sunset in autumn: warm, plain-spoken and easy to read for older eyes. Decided December 2026.

## Voice
- Speak to the writer as "you", gently and plainly: "Write here, in your own words…", "Skip anything you would rather not answer."
- New Zealand English. Sentence case everywhere, including labels and buttons.
- Buttons say what happens: "Open my book", "Begin this chapter", "Record my answer".

## Fonts
| Role | Face | Weight | Used for |
|---|---|---|---|
| Titles | Young Serif | 400 only | Book title, chapter titles, headings, long "Take your time" questions |
| Text | Literata | 400, 400 italic, 600/700 | Body, questions, labels, buttons, quotes (italic) |
| Handwriting | Gochi Hand | 400 | Only the handwritten insert, such as "great-" in chapter 10 |

All three are free Google Fonts (SIL Open Font License). Never fake a bold Young Serif. The handwriting face may later be replaced by the family's own handwriting font.

## Habits to avoid
These made earlier versions look machine-made:
- Spaced-out capitals above headings. Write labels in sentence case, bold, in the accent colour.
- A short accent rule under titles.
- Italic subtitles. Italic is for quotes, words spoken into a recording (class `spoken`, accent colour, website), and the short printed questions.
- Gradients other than the soft sunset page background, and emoji.

## Colour (website)
- Page: `peach` fading to `peach-pale`. Content sits on `cream` cards. Writing areas use `field`.
- Text is `ink`. Secondary text is `grey`, on cream or field only, never on peach.
- Each chapter has one accent (`chapter-1` to `chapter-10`) for its top edge, labels, buttons, progress bar and handwritten insert. Outside a chapter use `terra-web`.
- Chapter art sits centred at the top of the chapter page, blended (multiply) into the cream.

## Colour (print book)
White pages. `ink`, `grey`, one accent `terra-print` for every chapter, `line` for writing lines, `tint` for photo frames. The chapter accents are website only.

## Type scale
Web (root 20px): page title clamp 40 to 52px; question 34px Young Serif; body 20px with 1.5 line height; label 16px bold; small note 16px grey.

Print (A4): cover title 50pt; chapter title 41pt (chapter 10: 33pt, one line); page heading 27pt; long question 19pt, or 15pt when two share a page; short question 13pt; chapter quote 25pt italic; full-page quote 37pt italic; labels 12 to 14pt; running head and page number 11pt. Nothing under 11pt. Writing lines are 8.5mm apart.

## Shape and space
Cards: `radius-card`, soft brown shadow, 6px accent top edge on chapter pages. Buttons and fields: `radius-control`. One column, 880px at most. One question per screen.

## Buttons
Primary: accent fill, white text. Secondary: transparent with a 1px accent border. One primary per screen.

## Art
Soft autumn illustrations: one object group per chapter, the porch scenes on covers and the landing page. No photographs as decoration. On question screens the chapter's art is a large, faint watermark fixed to the bottom right, hidden while a text field has focus.

## Where it lives in the repo
Website: `web/app/globals.css`, `web/app/layout.tsx`, `web/lib/theme.ts`. Print: `print/gen.py`, `print/fonts/`. Words and questions: `content/book.json`.

The sign-in email is not yet restyled to these fonts.
