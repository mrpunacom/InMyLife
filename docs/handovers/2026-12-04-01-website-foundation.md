# Handover: 2026-12-04 01: Print book finalised, website foundation

**Session goal:** Finish the 64-page print book from the reworked plan doc, then start the website where the whole book is completed online.

**Done**
- Print book rebuilt from the reworked plan doc: all chapter questions, new quotes, Chapter 10 titled "To my grandchild" with a handwritten, angled "great-" and a caret. 64 pages, no overflow. Answer lines are auto-fitted to hold 64 pages, and `print/gen.py` lists every reduction.
- Repo scaffolded in `/Users/mrpuna/ClaudeProjects/InMyLife`: `content/` (shared source), `print/` (PDF generator), `web/` (Next.js 15), `supabase/migrations/`.
- Supabase project `htvfsvhzhpaaokblsnif` linked. Tables: gift_codes, books, answers, media, profile_fields, shares (RLS on). Function `redeem_gift_code(text)`.
- Site: landing, chapter list, chapter openers, one question per screen, email magic-link sign-in (`/signin`), gift-code redeem (`/welcome`), answers save to Supabase (device-only fallback when signed out).
- One gift code created for the first copy (edition `mum`). It is in the database only, not in git.

**Verified**
- Print text identical to the previously delivered PDF after moving to `content/book.json`.
- `npm run build` passes (118 pages). Redeem and answers tested in a rolled-back DB transaction: one book per user, repeat redeem returns the same book, gift_codes unreadable by clients.
- NOT yet tested: the real email link round trip in a browser.

**Not done / blocked**
- Nothing pushed to GitHub yet (shell cannot authenticate). Steve pushes: `git push -u origin main`.
- Supabase Auth redirect URLs not configured (needs `http://localhost:3000/**` and later the inmylife.nz domain).
- No Netlify site or inmylife.nz DNS yet.

**Decisions made:** see `docs/memory/DECISIONS.md` (D1 to D8).

**Needs Steve**
- `git push -u origin main`.
- Try the sign-in flow locally (`cd web && npm run dev`) and report what the email link does.
- Buy/point inmylife.nz when ready.

**Next steps, in order**
1. Fix any problems from the sign-in test; set Auth redirect URLs.
2. Voice recording per question with automatic transcription (Storage bucket `media`, `media` table already exists).
3. Photo upload for memento pages; About me and family tree as real forms (`profile_fields`).
4. Netlify deploy and inmylife.nz domain; holding page.
5. Export a finished book to print PDF from saved answers.
6. Read-only family share link (`shares` table).

**Gotchas**
- The Supabase MCP in the Claude session is bound to the JiGR project. Never use it for this project. Use the CLI from the repo folder on Steve's Mac: `/opt/homebrew/bin/supabase db push` and `db query --linked` (run through the Mac shell tool, not the Linux VM shell).
- Supabase has no `gen_random_bytes` by default; use `gen_random_uuid()`.
- The Linux VM shell can't delete files or push to GitHub; ask for delete permission once per session, and clear stray `.git/*.lock` files after commits.
- Question ids in `content/book.json` (e.g. `2.5`) are the keys for saved answers. Never renumber them once real answers exist.
- Print ids ("2.5") and the doc's blank-number rows: new questions got ids by position, so inserting a question mid-chapter would shift later ids. Add new questions at the end of a chapter's list, or give them explicit stable ids, before real answers exist.


## Addendum (same day)
- Voice recording + transcription added: migration `20261204020000_media_storage.sql`, function `supabase/functions/transcribe`, component `web/components/Recorder.tsx`. OpenAI key set as a Supabase secret and verified against OpenAI with a test clip. Storage policies tested in a rolled-back transaction.
- Gotcha: never run `npm run build` in `web/` while `npm run dev` is in use; stale `.next` breaks dev (fix: stop dev, `rm -rf .next`).
- Still untested end to end: real browser recording and the magic-link round trip.
