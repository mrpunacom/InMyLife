# Handover: 2026-12-05 01 (MB5): One answer box, watermark, "Before you begin"

**Session goal:** iPad test of voice and photos, then Steve's requests: tell spoken words from typed ones, chapter art watermark, the book's front pages online, a question list to proofread.

**Done**
- One written-answer box (Tiptap): words added from a recording show in class `spoken`; `answers.spoken` holds the ranges (D20). `web/components/AnswerBox.tsx`, `web/lib/spoken.ts`. Commit `003125a`, **deployed**.
- Chapter art watermark on question screens, fades while typing (D21). Same commit, **deployed**.
- "Before you begin" (D22): `/book/for`, `/book/how` (with microphone test), `/book/about` (family tree filled from boxes); listed on the Chapters page; redeem now lands on `/book/for`; signed-out entries carry into the book; migration `20261205010000_gift_dedication.sql`. **Committed, NOT deployed, migration NOT applied.**
- Proofreading copy of all 101 questions sent to Steve as "In My Life question bank.docx" (generated from `content/book.json`, not kept in the repo).

**Verified**
- Live, by Steve (screenshots from what looks like a device simulator, not confirmed as a real iPad), before `003125a`: redeem of the test code, saving, recording and transcription.
- Database: test photo and recording uploads each saved as two identical rows and files, milliseconds apart. Cause not known.
- `003125a`: answer box and watermark tested in Chrome against a stand-in Supabase before deploy; after deploy, pages and art return 200 and the new code is in the live files. Column `answers.spoken` is live.
- "Before you begin": tested in Chrome against a stand-in (redeem to dedication, saving, quick Next, tree tap, failed load, signed-out carry, mic test with a simulated mic). Migration run on a scratch local Postgres only.
- NOT verified: anything in Safari or on a real iPad since `003125a`; the new answer box signed in on the live site; HEIC photos; print on paper.

**Not done / blocked**
- Deploy of "Before you begin" (waiting for Steve to say deploy).
- Question 6.5 reads like a design note ("Per-child page: ..."); rewording suggested, waiting on Steve's proofread.
- Print: paper scan test, Vistaprint spec and delivery-time check, unmapped CMYK colours, sample order.
- Sign-in email still uses the old fonts; phone landing tweaks.
- Photos not shown in any export or print; recordings cannot be removed; book export; share link; handwriting sheet.

**Decisions made:** D20 to D22 in docs/memory/DECISIONS.md.

**Needs Steve**
- `git push`.
- Say "deploy" for "Before you begin".
- Real iPad test: record, "Add these words", type after, dictation, reload; watermark fades while typing; one photo and one recording appear only once; microphone test and its Safari help wording.
- Proofread the question bank.
- For the first copy's dedication: recipient name, who from, date, note (goes in `gift_codes.dedication`; do not put it or the code in docs).
- Still open from MB4: scan printed QR codes, read the full PDF, sending-only Resend key, Microsoft 365 `hello` alias.

**Next steps, in order (MB6)**
1. Apply the migration, deploy "Before you begin", check live.
2. iPad results; find the cause of the double uploads.
3. Apply proofreading changes to `content/book.json` (keep question ids); rebuild web and print, report line reductions.
4. Vistaprint spec and delivery-time check, then order the sample. Christmas makes this urgent.
5. Delete the test book and its files in Storage; to rehearse the gift, reset the test code and give it a sample dedication.
6. Restyle the sign-in email; export; share link; handwriting sheet.

**Gotchas**
- Apply the migration before or with the deploy (`supabase db push --linked`).
- Deploy: rsync the repo to a temp dir (without .git, node_modules, .next, .netlify, print, handwriting), then in `web/`: `npm ci`, `netlify deploy --build --prod --site 8a39ac71-1b6e-4b7a-9901-c66dc1ad6bc6`, in the background. Took about 3 minutes.
- New npm packages (Tiptap): run `npm install` in `web/` before local dev.
- Redeeming only copies a dedication into a new book; changing `gift_codes.dedication` later does nothing for an existing book.
- Gift code and account state: one book per account; the test code is now used.
- When testing a rebuilt Next app locally, stop the old `next-server` process first, or the new pages time out.
