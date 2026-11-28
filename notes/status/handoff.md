# Handoff - 2026-11-28

## Done this session
- Committed and pushed the presenter view (`75-presenter.js`), speaker notes, scene thumbnails / reorder / duplicate / overview (`72-scenes.js`).
- Set up the working format: CLAUDE.md rules + session economy, `/handoff` skill, SessionStart hook (`tools/session/facts.py`), `tools/session/quiet.py`, `notes/decisions.md`.
- `npm test`/`serve`/`icons` now go through `tools/py.js` (works on Windows).

## State
- Tests: all PASS, 0 failures (headless Chromium, mocks).
- Uncommitted: none. Pushed: yes.

## Next sub-step
Owner picks from the backlog (CLAUDE.md "Backlog"). Suggested: presenter view follow-up - thumbnails of current/next scene in the presenter window (`75-presenter.js`, reuse `Thumbs` from `72-scenes.js`), plus a test in `tests/test_web.py`.

## After that
- Presenter: notes editable from the presenter window; target duration with warning colour.
- Map storytelling: animated route drawing, map text labels, distance measuring.
- Historical borders layer with a year slider.

## Open questions for the owner
- First live run on Windows (real Wikipedia, tiles, DuckDuckGo) has not happened yet; worth a quick check of the installed app.
