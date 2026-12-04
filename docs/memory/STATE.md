# Current state (rewrite each session)

_Last updated: 2026-12-04 (session 4, MB4: colours, fonts, style guide, voice and photos)_

**Print book:** 64pp A4, built by `print/gen.py` from `content/book.json`. All 10 chapters, final quotes, Chapter 10 = "To my grandchild". Address is `inmylife.mrpuna.com`: QR codes on chapter openers, address and gift-code line inside the front cover, QR on the back cover. Rebuilt 2026-12-04 with the new fonts and question fixes: `print/book_cmyk.pdf` (not in git). The sign-in email still uses the old fonts. Before ordering: paper scan test, Vistaprint spec check, unmapped CMYK colours. Plan: Vistaprint sample of 1, then 10 to 12 copies; hardcover from scans later.

**Website:** live at https://inmylife.mrpuna.com (Netlify site `inmylife-app`). Cover art landing page, autumn colours (D16, accent per chapter in `web/lib/theme.ts`), new fonts (D17, see `docs/STYLE_GUIDE.md`), chapters, `/1`-`/10` QR redirects, one question per screen, email magic-link sign-in (confirmed working), gift-code redeem, answers saved, device answers carried into the book at sign-in (D19), voice recording with transcription, photo upload with captions. Voice and photos need a redeemed book. Not yet tested on the live site: redeem, save, record, photos. Not built: About me / family tree forms, book export, share link, removing a recording.

**Email:** Supabase custom SMTP via Resend, from `hello@mrpuna.com`; styled template in both sign-up and magic-link slots (copy in `supabase/templates/signin.html`).

**Supabase:** project `htvfsvhzhpaaokblsnif` (separate from JiGR). Tables: gift_codes, books, answers, media, profile_fields, shares (RLS on); function `redeem_gift_code`; bucket `media` (private, 25 MB, audio and photo types, D18); Edge Function `transcribe` (OpenAI whisper-1, key as secret). First copy's gift code and one throwaway `test` code are unused (both in `gift_codes`). 0 books.

**Handwriting font:** `handwriting/` pipeline built, tested on simulated scan only; needs a real filled template sheet.

**Repo:** `/Users/mrpuna/ClaudeProjects/InMyLife`, remote `github.com/mrpunacom/InMyLife`; Steve pushes.
