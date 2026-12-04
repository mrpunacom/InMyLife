# Handover: 2026-12-04 02: Live site, voice transcription, handwriting font pipeline

**Session goal:** Get the site live, add voice answers with transcription, explore handwriting-to-font.

**Done**
- Site deployed to Netlify (site `inmylife-app`, id `8a39ac71-1b6e-4b7a-9901-c66dc1ad6bc6`, team JiGR) and live at **https://inmylife.mrpuna.com** (CNAME `inmylife` -> `inmylife-app.netlify.app` in FX Domains DNS; Let's Encrypt cert issued). Netlify config is `web/netlify.toml`; env vars NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY set on the site.
- Voice answers: `web/components/Recorder.tsx` records in the browser, uploads to private Storage bucket `media` (policies in migration `20261204020000_media_storage.sql`), Edge Function `transcribe` (OpenAI whisper-1) writes `media.transcript`; button adds the words to the written answer. OPENAI_API_KEY is a Supabase secret (also in Steve's `web/.env.local`, which is gitignored). Key verified against OpenAI with a test clip.
- Print domain is now one setting: `domain` in `content/book.json` (currently `inmylife.nz`); `print/gen.py` builds QR codes and printed address from it.
- Handwriting font pipeline in `handwriting/` (template PDF, scan extractor, font builder -> TTF/WOFF2 with alternates). Tested only on a simulated scan. See `handwriting/README.md`.

**Verified**
- Live URL returns 200 with a valid certificate. DB rules tested in rolled-back transactions (redeem, answers, storage folders).
- NOT verified: real browser round trip on the live site (magic-link email, redeem a code, save an answer, record + transcribe). Steve was about to run this. Also not verified: handwriting pipeline on a real sheet.

**Not done / blocked**
- Latest local commits not yet pushed to GitHub (push from Steve's Mac: `git push`).
- Print book PDF NOT rebuilt with a new domain. Steve decided: "we will alter the QR codes before printing any books". Set `domain` to `inmylife.mrpuna.com` (or whatever is final), rebuild print, and re-check page 3, chapter openers and the back cover.
- Printed wording is stale: page 3 and each chapter opener say "Online recording opens in 2027". The site is working, so reword (suggested: "Scan to write or record this chapter online"). Steve has not yet approved the wording.
- Supabase Auth Site URL / redirect URLs: Steve said "Done" for adding `https://inmylife.mrpuna.com/**` (and keep localhost).
- Vistaprint sample order (planned mid-November) status unknown; ask.

**Decisions made:** D9 (handwriting pipeline in-repo), and OpenAI transcription chosen (option A, D5 refined). Site address is `inmylife.mrpuna.com`; the earlier plan for inmylife.nz is dropped for now.

**Needs Steve**
- `git push` of local commits.
- Test the live flow; use a throwaway gift code (ask me to create one) so the first copy's code stays unused. The first copy's code is in the `gift_codes` table (read it with the Supabase CLI; it is not in git).
- Print the handwriting template (`python3 make_template.py handwriting_template.pdf` in `handwriting/`), have his mum fill it in, scan both sheets and send them.
- Final decision on the web address printed in the book.

**Next steps, in order**
1. Fix anything from Steve's live test (magic link, redeem, save, record).
2. Update `domain` and the "2027" wording in the print book; rebuild PDF; check Vistaprint file specs (bleed, covers) before ordering.
3. Run the handwriting template with a real sheet; tune spacing; then use the font in the export.
4. Photos for memento pages; About me and family tree forms (`profile_fields`).
5. Export finished book to print PDF from saved answers (use her font if available).
6. Read-only family share link (`shares`).

**Gotchas**
- **Netlify CLI is linked to the JiGR production site at the home-folder level** (`~/.netlify/state.json`), so from any folder it targets JiGR. Always pass `--site 8a39ac71-1b6e-4b7a-9901-c66dc1ad6bc6` (or set `NETLIFY_SITE_ID`). Deploy: `cd web && NETLIFY_SITE_ID=<id> netlify deploy --build --prod --site <id>`. Never run `netlify link`/`unlink` without asking.
- A netlify.toml at the repo root with `base` breaks CLI deploys; config lives in `web/netlify.toml`.
- The Supabase MCP is bound to the JiGR project; use the Supabase CLI on the Mac (`/opt/homebrew/bin/supabase`, via the Mac shell tool, not the Linux VM). Project ref `htvfsvhzhpaaokblsnif`.
- Never run `npm run build` in `web/` while `npm run dev` is in use; stale `.next` breaks dev (stop dev, `rm -rf .next`).
- The Linux VM shell can't push to GitHub or delete files without permission; clear stray `.git/*.lock` after commits.
- Question ids in `content/book.json` are the keys for saved answers; don't renumber once real answers exist.
- potracer treats `False` as filled: pass the inverted mask (already handled in `handwriting/build_font.py`).
