# Handover: 2026-12-04 04 (MB4): Colours, fonts, style guide, voice and photos

**Session goal:** Website colours, then rework the fonts; later fix the answer box and get voice and photo capture usable.

**Done**
- Autumn website colours (D16): `web/lib/theme.ts`, `web/app/globals.css` and pages. Commit `d8b27bb`.
- Fonts for web and print (D17), `docs/STYLE_GUIDE.md`, design system artifact, question wording fixes (1.1, 1.6 replaced, 2.6, 5.5, 5.7, 10.9). Print PDF rebuilt: `print/book_cmyk.pdf` (not in git). Commit `4331806`.
- Typed answers now sit on the ruled lines. Commit `edf0b4b`.
- Storage: one private `media` bucket, 25 MB limit, audio and photo types only (`supabase/migrations/20261204030000_media_limits.sql`, applied).
- Signed-out visitors see a "Sign in to record" box (`web/components/LockedExtras.tsx`).
- Photos on each question: add, caption, remove; original file kept (`web/components/Photos.tsx`).
- Answers typed before sign-in are copied into the book; if the book already has words, the device's go underneath (`web/lib/carryDeviceAnswers.ts`).
- Fixed: last words lost on a quick Next; a failed load could save an empty box over an answer (`web/components/QuestionScreen.tsx`).
- Created a throwaway gift code for testing (edition `test` in `gift_codes`).
- All website changes deployed.

**Verified**
- Live after the last deploy: `/`, `/book`, `/book/2/2.1`, `/signin`, `/welcome` return 200; the new text and styles are in the live files.
- Before deploy, in a browser against a stand-in for Supabase: signed-out box, quick Next keeps text, device answers merged, photo add/caption/remove, wrong file type refused, failed load writes nothing.
- Database: 0 books; test code and first copy's code both unused.
- Steve approved colours, fonts and the answer box on iPad.
- NOT verified: gift-code redeem, saving, recording, transcription and photo upload against the real Supabase; HEIC photos; print on paper.

**Not done / blocked**
- Print: paper scan test, Vistaprint spec and delivery-time check, unmapped CMYK colours, sample order.
- Sign-in email still uses the old fonts.
- Photos are not shown in any export or print yet. Recordings cannot be removed from the site.
- Phone landing tweaks; About me and family tree forms; book export; share link; handwriting sheet.

**Decisions made:** D16 to D19 in docs/memory/DECISIONS.md.

**Needs Steve**
- `git push`.
- iPad test: type signed out, sign in with own email, redeem the TEST code (not the first copy's), check the typed answer arrived, record, add a photo with caption.
- Print the inside-front-cover page and one chapter opener at 100% and scan the QR; read the full PDF.
- Resend: use a Sending-access key limited to mrpuna.com, then delete the full-access key `InMyLife26`.
- Microsoft 365: add the `hello` alias.

**Next steps, in order (MB5)**
1. Results of the iPad test; fix what it shows.
2. Delete the test book (and its files in Storage) so Steve's account is free.
3. Vistaprint spec and delivery-time check, then order the sample.
4. Restyle the sign-in email; phone landing tweaks.
5. About me and family tree forms; export; share link; handwriting sheet.

**Gotchas**
- Voice and photos only show when signed in with a redeemed book. "Saved on this device" means there is no book.
- Each account gets one book: redeeming any code ties that account to that book.
- Deleting a book row removes its database rows, not its files in Storage; remove those separately.
- Deploy from a temporary rsync copy, in the background, with `--site 8a39ac71-1b6e-4b7a-9901-c66dc1ad6bc6`. If Netlify fails uploading blobs, retry.
- `print/render.py` has a hardcoded cloud path; run a copy with the path changed (needs `segno` for `gen.py`).
