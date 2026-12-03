# Project memory: how sessions hand over

This project runs across many chats. Nothing is remembered between them except what is written here and in git.

**Start of every session:** read `docs/handovers/LATEST.md` (it points at the newest handover), then `docs/memory/DECISIONS.md` and `docs/memory/STATE.md`.

**End of every session:** write a new handover from `docs/handovers/TEMPLATE.md`, update `LATEST.md`, add anything decided to `DECISIONS.md`, refresh `STATE.md`, append a line to `docs/memory/UPDATES.md`, and commit.

- `handovers/`: one file per session, named `YYYY-MM-DD-NN-short-title.md`. Never edited after the fact except to fix errors.
- `memory/STATE.md`: what exists and works right now. Rewritten each session (not a log).
- `memory/DECISIONS.md`: choices made and why. Append only; mark old ones superseded rather than deleting.
- `memory/UPDATES.md`: one-line changelog, newest at the top.

Never put secrets here: no API keys, passwords or gift codes. Say where they live instead.
