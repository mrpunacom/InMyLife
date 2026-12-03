# Current state (rewrite each session)

_Last updated: 2026-12-04 (later)_

**Print book:** 64pp A4, built by `print/gen.py` from `content/book.json`. Chapters 1 to 10, quotes final, Chapter 10 = "To my grandchild" with angled "great-". Plan: Vistaprint sample order of 1, then 10 to 12 copies. Hardcover from scans later.

**Website (`web/`):** Next.js 15, static pages. Works: landing, chapters, question screens, email sign-in, gift-code redeem, answers saved to Supabase. Voice answers: browser recording to private Storage bucket `media`, Edge Function `transcribe` (OpenAI whisper-1, key stored as a Supabase secret, never in git) writes the transcript to `media.transcript`. Not built: photos, About me / tree forms, export, share link, deploy.

**Supabase:** project `htvfsvhzhpaaokblsnif` (own project, separate from JiGR). Migrations in `supabase/migrations/`. One gift code exists for the first copy.

**Repo:** `/Users/mrpuna/ClaudeProjects/InMyLife`, remote `github.com/mrpunacom/InMyLife`. Local commits exist; not pushed yet.

**Domain:** inmylife.nz not yet wired.
