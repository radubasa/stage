# Handoff - 2026-11-30

## Done this session
- Pin drift (Bab-el-Mandeb, Yemen/Djibouti): could not reproduce on the current build (real GPU, real Esri tiles, 100/125/150 % scaling, flight in/back, direct open, reload, wheel/pinch zoom, window resize, DPR change: pins within 1-3 px of a GL dot at the same spot every frame). Owner checked again: all clear. No code change.
- c423a77 Map: pin kinds (roadmap 5, prompt 5)
  - Optional pin fields `kind` (dot, port, chokepoint, city, battle, star), `size: 'large'`, `minZoom`; no kind = the old dot.
  - Kind icons are new `IP` entries (white stroke in a coloured disc); `.pin.ico`, `.pin.big`, `.pin.hid` CSS in shell.html.
  - `pinMenu()` on right-click or 450 ms touch hold: kind, size, show from zoom (every / 4 / 6 / 8 / now), edit label, delete; one undo step each. `pinVis()` on `zoom`.
  - Red Sea sample: ports, large choke points, Cape star; Yemen/Djibouti `minZoom: 6`. Thumbnails skip hidden pins.
  - Help row, README map line, CLAUDE.md map note, notes/decisions.md line.

## State
- Tests: 90 PASS, 0 failures (6 new: kind icons + large, plain pin unchanged, minZoom hide/show, right-click menu, kind serializes, undo).
- Checked `tests/out/map_pin_kinds.png`. No phone screenshot of pin kinds or of the long-press menu yet.
- Uncommitted: none (after this handoff commit).
- Pushed: yes (3fd7790 and earlier; this note is the only local commit).

## Next sub-step
Prompt 6 in `notes/prompts.md` (roadmap 6, presenter view follow-ups): current/next scene thumbnails in the presenter window, notes editable there, target duration with a warning colour. Files: `src/js/75-presenter.js`, `src/shell.html`; check with the presenter tests in `tests/test_web.py`.

## After that
- Prompt 7: country fact card (Wikidata)
- Maybe: phone screenshot of a long-press pin menu and of pin kinds
- Maybe: arrows / dash toggle on an existing route by clicking it

## Open questions for the owner
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
