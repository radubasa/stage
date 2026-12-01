# Handoff - 2026-12-01

## Done this session
- ca2545f Library: scene cards show a small glass badge (bottom-left of the thumbnail) when `scene.fly` is slow (flight icon) or cut (new `cut` icon in `IP`); title "Flight: slow/cut" (ro strings already existed). Tests: badge on slow/cut cards, none on normal; screenshot `tests/out/lib_flight_badges.png`.

## State
- Tests: full run 199 PASS, 0 failures
- Uncommitted: this file only
- Pushed: no (main is 6 commits ahead of origin)

## Next sub-step
Lift the country fact card above the attribution chip: the fact card (`22-facts.js`, glass DOM marker opened by `openFact` in `20-map.js`) can sit on top of the bottom-right "Natural Earth" attribution chip. Keep it clear of the chip (and of the toolbar via `--tbb`). Check: a test in the facts section of `tests/test_web.py` that the card's rect doesn't overlap the attribution chip when opened near the bottom-right; look at the screenshot.

## After that
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; phone dock 93 px wider than its box; handout thumbnails are ~320 px, a bit soft at A4 width
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
