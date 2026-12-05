# Current state (rewrite each session)

_Last updated: 2026-12-06 (session 6, MB6: proofreading, children pages, Vistaprint check, new cover)_

**Print book:** 64pp A4, built by `print/gen.py` from `content/book.json`. All 10 chapters, final quotes, Chapter 10 = "To my grandchild". Address is `inmylife.mrpuna.com`: QR codes on chapter openers, address and gift-code line inside the front cover, QR on the back cover. Rebuilt 2026-12-05 with Steve's proofreading: `print/book_cmyk.pdf` (not in git). The sign-in email still uses the old fonts. Rebuilt 2026-12-06 with the new cover (D24) and margins fixed for Vistaprint (text 1 cm inside trim). Vistaprint NZ on 2026-12-06: A4, 64pp, premium cover, 1 copy NZ$37.99 and 10 copies NZ$194.99 before GST and delivery; standard delivery 4-8 business days, estimate for an order that day was 14 Dec. Not yet ordered. Still open: paper scan test; pictures are RGB and a few text colours are mapped to the nearest print colour. Plan: Vistaprint sample of 1, then 10 to 12 copies; hardcover from scans later.

**Website:** live at https://inmylife.mrpuna.com (Netlify site `inmylife-app`). Cover art landing page, autumn colours (D16, accent per chapter in `web/lib/theme.ts`), fonts (D17, see `docs/STYLE_GUIDE.md`), chapters, `/1`-`/10` QR redirects, one question per screen, email magic-link sign-in, gift-code redeem, one answer box with spoken words styled (D20), chapter art watermark (D21), device answers carried into the book at sign-in (D19), voice recording with transcription, photo upload with captions. Voice and photos need a redeemed book. Redeem, save, record and transcription worked in Steve's test; real iPad test of the current version still to do. Known: test uploads were saved twice (cause unknown).

**"Before you begin"** (D22): `/book/for`, `/book/how`, `/book/about` deployed 2026-12-05 about 15:10, gift-code dedication migration `20261205010000_gift_dedication.sql` applied. Steve's test book has saved dedication, About me and family tree entries.

**Children pages** (D23): `/book/6/6.5` and `/book/child/<n>/<birth|grow|today>`, deployed 2026-12-06. Tested against a stand-in database only; recording and photos on these pages not yet tried.

**Deploys:** by Netlify CLI from this Mac. The site is not linked to GitHub, so a push does not deploy.

Not built: book export, share link, removing a recording.

**Email:** Supabase custom SMTP via Resend, from `hello@mrpuna.com`; styled template in both sign-up and magic-link slots (copy in `supabase/templates/signin.html`).

**Supabase:** project `htvfsvhzhpaaokblsnif` (separate from JiGR). Tables: gift_codes, books, answers (now with `spoken`), media, profile_fields, shares (RLS on); function `redeem_gift_code`; bucket `media` (private, 25 MB, audio and photo types, D18); Edge Function `transcribe` (OpenAI whisper-1, key as secret). First copy's gift code unused; the `test` code is redeemed. 1 test book (Steve's): 3 answers, 2 recordings, 2 photos, 4 files.

**Handwriting font:** `handwriting/` pipeline built, tested on simulated scan only; needs a real filled template sheet.

**Repo:** `/Users/mrpuna/ClaudeProjects/InMyLife`, remote `github.com/mrpunacom/InMyLife`; Steve pushes.
