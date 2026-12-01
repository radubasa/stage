# Handoff - 2026-12-01

## Done this session
- 82594f5 Map: the fact card is placed by measurement (`placeFact()` in `20-map.js`, anchor top-left + offset): inside the panel, clear of the attribution chip, the toolbar and the dock; decided at 230 px so it doesn't jump when facts load; re-placed after `fillFact`. Test + screenshot `tests/out/map_fact_corner.png`. CLAUDE.md map section updated.

## State
- Tests: full run 200 PASS, 0 failures
- Uncommitted: this file only
- Pushed: no (main is 7 commits ahead of origin)

## Next sub-step
Phone dock is about 93 px wider than its box: on the 390 px phone viewport `#dock` content overflows (see `tests/out/phone.png`). Find the cause in the dock CSS in `src/shell.html` (and `Dock` in `70-ui.js`), make it fit (hide or shrink lower-priority buttons under a width query), keep touch targets >= 40 px. Check: a phone test in `tests/test_web.py` that `#dock` scrollWidth <= clientWidth and its rect sits inside 0..390; look at the phone screenshots.

## After that
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; handout thumbnails are ~320 px, a bit soft at A4 width
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
