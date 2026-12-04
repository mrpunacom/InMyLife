# In My Life

A handwritten life-story prompt book (print) and the website where the whole book is completed online (inmylife.mrpuna.com).

## Layout
- `content/`: **single source of truth.** `book.json` (chapters, questions, quotes, line counts for print) and `art/` (chapter illustrations, covers, family tree).
- `print/`: generates the 64-page Vistaprint A4 booklet from `content/`.
- `web/`: Next.js site. Reads the same `content/` (synced at build time).
- `supabase/migrations/`: database schema (books, answers, media, shares; row-level security on).

## Print book
```
cd print
python3 gen.py && python3 render.py && python3 cmyk.py   # -> book_cmyk.pdf
```
Needs Python (playwright, segno, pikepdf) and Chrome for Playwright. `gen.py` auto-fits answer lines to keep exactly 64 pages and lists every reduction.

## Website
```
cd web
cp .env.example .env.local   # add Supabase keys when connected
npm install
npm run dev
```
Today: chapter list, chapter openers, one question per screen, autosave on this device. Next: Supabase sign-in by gift code, saving answers, voice and photo upload, transcription, book export.

## Editing the questions
Change `content/book.json`, then rebuild print and web. Question `id`s are stable keys for saved answers; don't renumber them once people are answering.
