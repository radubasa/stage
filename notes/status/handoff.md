# Handoff - 2026-12-02

## Done this session
- f834b1f Phone: a note in the lower panel ends above the dock. `.note` bottom padding is `max(clamp(26px,7%,96px), calc(var(--tbb,10px) + 2px))`, so `fit()` sizes the text to the area above the dock (no change on TV panels: `--tbb` is 10 px there). Clearing the Edit button too (+46 px) left 121 of the 165 px the sample note needs at 14 px, so the last line was hidden; now it fits. Test `phone: whole note shows, last line above the dock`.

## State
- Tests: full run 206 PASS, 0 failures (~14 min)
- Uncommitted: none (after this file's commit)
- Pushed: yes (owner asked to push at the end)

## Next sub-step
Per-route "Follow on entry" (saved, like "Draw on entry"): a `follow: true` flag on a route in `st.routes`, a switch in `routeMenu()` (`src/js/20-map.js`), and `goScene` runs `followRoute(i)` after the flight and `playRoutes()` finish. Check: a test that opening the scene sets `this.trip` and that Esc stops it; Romanian strings in `06-strings-ro.js`.

## After that
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; handout thumbnails are ~320 px, a bit soft at A4 width
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Phone, controls showing: the note's round Edit button sits over the end of the last line (`tests/out/phone_dock.png`); it fades when idle. OK, or move Edit next to the expand button at the top on phones?
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scena", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
