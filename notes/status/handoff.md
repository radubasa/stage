# Handoff - 2026-11-30

## Done this session
- 75d15d1 Map: Measure tool (roadmap 4, prompt 4)
  - Ruler icon in the map toolbar. Clicks add points to `this.draft` (dashed `ov-draft` line, new dark `ov-draft-case` under it so it shows on light styles).
  - `measureChip()`: glass DOM marker at the last point with the live great-circle total (`gcDist()`, haversine, R 6371.0088 km; `fmtDist()`), unit button km/nmi (session-wide `MUNIT`), "Keep" button.
  - Keep = plain route + `st.texts` label with the distance, one undo step. Esc clears, second Esc leaves the tool.
  - `.mchip` CSS in shell.html; README map line, CLAUDE.md map note, one line in notes/decisions.md.

## State
- Tests: 84 PASS, 0 failures (4 new: Port Said-Suez 146 km within 1 %, nmi toggle, Keep, Escape).
- One run hit a MapLibre "Maximum call stack size exceeded" (in `_calcMatrices`). Cause not confirmed; likely the test's `jumpTo` landing during a flight. The test now waits for the map to be still and the next run was clean. Page-error stacks in tests are now kept to 1500 chars in case it comes back.
- Checked `tests/out/map_measure.png`. No phone screenshot of the measure tool yet.
- Uncommitted: none (after this handoff commit).
- Pushed: no.

## Next sub-step
Owner's first live run -> `notes/status/live-run.md` -> prompt 1 in `notes/prompts.md` (fixes). If the owner hasn't done the run yet: prompt 5 (pin styles, roadmap 5).

## After that
- Roadmap 5: pin styles
- Maybe: arrows / dash toggle on an existing route by clicking it
- Maybe: measure chip check on a phone screenshot

## Open questions for the owner
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
