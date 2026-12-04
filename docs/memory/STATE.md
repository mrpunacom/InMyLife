# Current state (rewrite each session)

_Last updated: 2026-12-04 (end of session 2)_

**Print book:** 64pp A4, built by `print/gen.py` from `content/book.json`. All 10 chapters, final quotes, Chapter 10 = "To my grandchild" with angled "great-". Web address/QR codes come from `domain` in `content/book.json` (still `inmylife.nz`, to change before printing). Printed "opens in 2027" wording is out of date. Plan: Vistaprint sample of 1, then 10 to 12 copies; hardcover from scans later.

**Website:** live at https://inmylife.mrpuna.com (Netlify site `inmylife-app`). Works: landing, chapters, one question per screen, email magic-link sign-in, gift-code redeem, answers saved to Supabase, voice recording with transcription. Untested end to end on the live site. Not built: photos, About me / family tree forms, book export, share link.

**Supabase:** project `htvfsvhzhpaaokblsnif` (separate from JiGR). Tables: gift_codes, books, answers, media, profile_fields, shares (RLS on); function `redeem_gift_code`; bucket `media`; Edge Function `transcribe` (OpenAI whisper-1, key as secret).

**Handwriting font:** `handwriting/` pipeline built, tested on simulated scan only; needs a real filled template sheet.

**Repo:** `/Users/mrpuna/ClaudeProjects/InMyLife`, remote `github.com/mrpunacom/InMyLife`; Steve pushes (VM cannot).
