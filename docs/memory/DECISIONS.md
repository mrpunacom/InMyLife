# Decisions (append only)

- **D1 (2026-12-04):** `content/book.json` is the single source for print and web. Edit questions there, not in two places.
- **D2:** Web stack: Next.js on Netlify, Supabase for auth, database and storage. Same family as JiGR.
- **D3:** Separate Supabase project for this app, not JiGR's. Private family material.
- **D4:** Passwordless sign-in: email magic link plus a one-time printed gift code to create the book.
- **D5:** Voice answers are recorded and also transcribed, so they can go into a printed book.
- **D6:** Private by default, no AI training on stories, one-click export. Read-only family link only when the owner shares it.
- **D7:** The printed book is the Christmas 2026 gift. Online opens 2027; only a holding page is needed for Christmas.
- **D8:** Print generator auto-fits answer lines to keep exactly 64 pages (Vistaprint maximum) and reports reductions. The website has no page limit.
- **D9 (2026-12-04):** Handwriting-to-font is built in-repo (`handwriting/`), not with OpenAI or a font service: printable 2-sheet template, scan reader, font builder (TTF/WOFF2 with alternates). Tested on a simulated scan only; needs a real sheet.
- **D10 (2026-12-04):** Site address is `inmylife.mrpuna.com` (Netlify). QR codes and printed address will be changed to match before any books are printed.
- **D11:** Voice transcription uses OpenAI (option A): audio goes to OpenAI via a Supabase Edge Function; mention in privacy wording.
