# Handover: 2026-12-04 03 (MB2): Sign-in email working, print address and QR codes, landing art

**Session goal:** Make sign-in work on the live site for someone outside the Supabase team, and settle the printed address.

**Done**
- Supabase Auth Site URL is https://inmylife.mrpuna.com; redirect URLs `https://inmylife.mrpuna.com/**` and `http://localhost:3000/**`.
- Landing page uses the front and back cover art as its background (`web/app/page.tsx`, `web/app/globals.css`, `content/art/cover-web.jpg`, `back-web.jpg`). Deployed.
- Printed QR codes point at `/1` to `/10`, which returned 404. Redirects added in `web/next.config.mjs` and deployed.
- Print book: `domain` is `inmylife.mrpuna.com`; openers say "Scan to write or record this chapter online." with no printed address; address and a gift-code line are inside the front cover; hard-coded inmylife.nz removed from the back cover (`print/gen.py`, `content/book.json`). Rebuilt to `print/book_cmyk.pdf` (gitignored, on Steve's Mac).
- Test book reset, so the first copy's gift code is unused again.
- Custom SMTP through Resend (separate account for this project), sender `hello@mrpuna.com`, name "In My Life", `smtp.resend.com:465`, username `resend`, password is a Resend API key held in Supabase. Email limit now 30 an hour.
- DNS in FX Domains for mrpuna.com: TXT `resend._domainkey`, CNAME `rsend`, CNAME `send`, TXT `_dmarc`. Microsoft 365 MX and SPF untouched; Resend receiving left off.
- New sign-in email design (faded cover art, "Open my book" button, subject "Your link to In My Life") saved in both the "Confirm sign up" and "Magic link or OTP" templates. Copy in `supabase/templates/signin.html`; picture is `content/art/email-watermark.jpg`, served by the live site.

**Verified**
- `/1` to `/10` on the live site land on the right chapter.
- Print rebuild: 64 pages, no overflow, all 12 QR codes decoded to the new address (decoded from the render, not from paper).
- Resend shows the domain verified. Steve received the sign-in email in Mail and the link opened the live site at the gift-code screen. He approved the new design from a real email.
- Both templates reopened in the dashboard after saving. Database: 0 books, 0 answers, 1 gift code.
- NOT verified: redeem, save and voice recording on the live site; the email on iPhone or in other mail apps; a scan of a printed QR code.

**Not done / blocked**
- Print: scan test on paper; Vistaprint file specs (bleed, covers); `cmyk.py` reported unmapped colours (255,251,243), (0,0,0), (251,247,239), (74,63,54), around the family tree and back cover; auto-fit reported line reductions. Vistaprint sample order status unknown.
- Phone landing tweaks (agreed, not started): fade the join between the two covers; shorter lower panel without the second button on phones; keep "A life story, in your own words" on one line; perhaps soften the sky behind the tagline.
- Site colour (agreed, not started): see D16. Preview before deploying.

**Decisions made:** D12 to D16 in docs/memory/DECISIONS.md.

**Needs Steve**
- `git push`.
- Resend: make sure Supabase uses a Sending-access key limited to mrpuna.com, then delete the full-access key `InMyLife26`. Not confirmed which key is in use.
- Microsoft 365: add `hello` as an alias so replies to the sign-in email do not bounce.
- Print one chapter opener and the inside-front-cover page and scan the QR code.

**Next steps, in order (MB3)**
1. Print book checks above, then order the sample.
2. Phone landing tweaks.
3. Site colour.
4. Live round trip with a throwaway gift code: redeem, save, record and transcribe.
5. Handwriting template with a real sheet; photos; About me and family tree forms; book export; share link.

**Gotchas**
- Deploy from a temporary rsync copy while the dev server is running, and run it in the background: it takes longer than the Mac shell tool's time limit. Always pass `--site 8a39ac71-1b6e-4b7a-9901-c66dc1ad6bc6` (the CLI is otherwise linked to JiGR).
- Supabase SMTP "Password" is the Resend API key. A wrong one shows as `535 Authentication credentials invalid` in Logs > Auth.
- `supabase/templates/signin.html` is a copy only; edit the templates in the dashboard (both of them).
- First-time and returning users get different Supabase templates.
- Do not enter the real gift code when testing sign-in; it would attach the first copy to that account.
- `web/public/art/` is generated from `content/art/` at build time.
