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
- **D12 (2026-12-04):** The printed address stays `inmylife.mrpuna.com`: no new domain before Christmas and no URL shortener. Chapter openers carry a QR code only; the address is printed once inside the front cover; the back cover has a QR only.
- **D13:** Printed wording is "Scan to write or record this chapter online." Supersedes the "opens in 2027" wording (and that part of D7: the site is already live).
- **D14:** Sign-in email is sent through Resend from `hello@mrpuna.com` (Supabase custom SMTP).
- **D15:** Sign-in email design: cover art as a soft watermark, one "Open my book" button, same design for first-time and returning sign-in.
- **D16:** Site colour (website only): sunset peach backgrounds from the cover art with cream writing cards, plus an accent colour per chapter and the chapter illustration at the top of chapter pages; keep text contrast high.
- **D17 (2026-12-04):** Fonts for web and print are option A "Picture book": Young Serif (titles), Literata (text), Gochi Hand (handwritten insert). Sentence-case labels, no short rule under titles, upright subtitles. Reference: `docs/STYLE_GUIDE.md` and the "In My Life" design system artifact (https://claude.ai/artifact/RsiekpaacHejjd9W3qj882).
