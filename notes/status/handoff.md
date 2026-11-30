# Handoff - 2026-11-30

## Done this session
- 8de9a8b Presenter follow-ups (roadmap 6, prompt 6)
  - Presenter state now carries `sid`, `nextId`, layouts, `tid`, `dur`.
  - Current-scene thumbnail beside the notes and next-scene thumbnail in the Next card, read from FileDB; `Thumbs.put` posts `{type:'thumb', id}` and the presenter reloads it (`FileDB.forget` drops the in-memory copy). On phones only the next one shows.
  - Target duration per topic (`t.dur`, minutes): "Target" button next to the timer, number input; amber in the last 10 %, red past it. Sent as `{type:'dur', tid, min}`; the stage window saves it.
  - Notes editable in the presenter (E or pencil, Esc ends): `{type:'notes', sid, text}`, saved by scene id; the stage's notes editor refreshes if it shows that scene and isn't focused.
  - `PresenterWin` added to `window.Stage`; help row, README, CLAUDE.md, decisions line.

## State
- Tests: 104 PASS, 0 failures (13 new presenter checks).
- Flaky: first run had a MapLibre "Maximum call stack size exceeded" (resize -> globe `_calcMatrices`), same as seen once before; next two runs clean. Cause still unknown.
- Checked `tests/out/presenter_warn.png`, `presenter_edit.png`, `presenter_narrow.png`.
- Uncommitted: none (after this handoff commit).
- Pushed: no.

## Next sub-step
Prompt 7 in `notes/prompts.md` (roadmap 7): country fact card (Wikidata). Read the prompt and the Map section of CLAUDE.md; add the service to README and "Outside services used"; mock it in `tests/mocks.py`.

## After that
- Maybe: the MapLibre stack-overflow flake: catch which test resizes the globe at the time (log the test step with the page error)
- Maybe: phone screenshot of a long-press pin menu and of pin kinds
- Maybe: arrows / dash toggle on an existing route by clicking it

## Open questions for the owner
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
