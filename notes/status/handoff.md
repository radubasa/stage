# Handoff - 2026-12-01

## Done this session
- 3f07b33 Handout: the placeholder class was `.ph`, which also matches the panel header rule (`.ph{position:absolute;top:10px...}`, shell line 59), so glyph cards for scenes without a picture were stacked over page 1 and pages 2-3 had none. Renamed to `ho-ph`; new test checks each picture sits between its page's header and name. `tests/out/handout.pdf` checked: page 1 thumbnail, pages 2-3 glyph card, all in place.

## State
- Tests: full run 196 PASS, 1 failure: `years: when idle the year stays and the slider hides ['1','1','1']` - flaky, `ONLY=years` passes (13 PASS). The check adds `body.idle` by hand; in the long run something (idle timer / pointer activity) likely removes it before the opacities are read.
- Uncommitted: this file only
- Pushed: no (main is 22 commits ahead of origin)

## Next sub-step
Make the idle-year check robust: in `tests/test_web.py` around line 249, stop the idle class from being cleared during the read (e.g. read opacities in the same frame after re-adding `idle`, or call the app's own idle setter if one exists - grep `classList.*idle` in `src/js`). Confirm with `ONLY=years` and then a full run.

## After that
- Maybe: a small flight badge on scene thumbnails (today the setting shows only on hover)
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; lift the fact card above the attribution chip; phone dock 93 px wider than its box; handout thumbnails are ~320 px, a bit soft at A4 width
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scena", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
