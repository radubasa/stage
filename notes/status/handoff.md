# Handoff - 2026-12-01

## Done this session
- 3586a1a Tests: the idle-year check now adds `body.idle` and reads the opacities in the same task (transitions are off, so getComputedStyle is final). Before, it waited two frames, and in the long run `Idle.poke()` cleared the class in between, giving ['1','1','1']. The idle screenshot blurs and re-adds `idle` first; `tests/out/map_years_idle.png` now shows only the year.

## State
- Tests: full run 197 PASS, 0 failures (before the screenshot-only tweak; `ONLY=years` 13 PASS after it)
- Uncommitted: this file only
- Pushed: no (main is 4 commits ahead of origin)

## Next sub-step
Flight badge on scene thumbnails: in the Library scene grid (`72-scenes.js`, scene card), show a small glass badge (icon only, with `title`) when `scene.fly` is `slow` or `cut`; today it shows only on hover. Add the Romanian strings to `06-strings-ro.js`. Check: new test in `tests/test_web.py` (flight section) that a slow scene's card has the badge and a normal one doesn't; look at the Library screenshot.

## After that
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; lift the fact card above the attribution chip; phone dock 93 px wider than its box; handout thumbnails are ~320 px, a bit soft at A4 width
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
