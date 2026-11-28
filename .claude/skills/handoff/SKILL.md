---
name: handoff
description: End a work session on Stage. Writes notes/status/handoff.md (what was done, state of tests, next sub-step) so the owner can /clear and the next session can "continue per notes/status/handoff.md". Use when the owner types /handoff, when a sub-step is done, or when the context warning fires.
---

# Handoff

1. Finish the smallest green piece. Don't leave a half-edit: either complete it or revert it.
2. Make sure `docs/` is rebuilt and tests pass:
   `node tools/py.js tools/session/quiet.py -- npm run build` then `node tools/py.js tools/session/quiet.py -- npm test`.
3. Commit if anything is uncommitted and green (clear message, source + `docs/` together). Do **not** push unless the owner said so in this session.
4. Stop anything you started in the background (servers, Electron, browsers).
5. Overwrite `notes/status/handoff.md` with this shape, short (under ~40 lines), ASCII file names, facts only:

```markdown
# Handoff - <YYYY-MM-DD>

## Done this session
- <one line per change, with commit hash>

## State
- Tests: <N PASS, 0 failures | what fails and why>
- Uncommitted: <none | list>
- Pushed: <yes/no>

## Next sub-step
<one concrete step: what, which files, how to check it. Exactly one.>

## After that
- <backlog items in order, one line each>

## Open questions for the owner
- <only if any>
```

6. If a decision was settled this session, add one line to `notes/decisions.md` (date, decision, why).
7. Tell the owner in two or three lines: what's done, what's next, and "run /clear, then: continue per notes/status/handoff.md".
