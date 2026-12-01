# Handoff - 2026-12-01

## Done this session
- 76fd23d Test output encoding: `tests/test_web.py` and `tools/session/quiet.py` reconfigure stdout/stderr to UTF-8 (errors='replace'); quiet.py also passes `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` to the child. No env vars needed on Windows any more.

## State
- Tests: `ONLY=handout` 11 PASS and `ONLY=ro` 22 PASS via quiet.py from PowerShell, no env vars; plain `npm test` piped also fine. Full run not repeated (last full: 194 PASS); no app code changed, so no rebuild.
- Uncommitted: this file only
- Pushed: no (main is 18 commits ahead of origin)

## Next sub-step
Handout: make missing scene thumbnails before printing. In `72-scenes.js` `Handout.print()`, when scenes lack `Thumbs.url`, offer "Make pictures first" (toast action or inline button) that visits each scene in turn (`goScene` + `Thumbs.ensure`, waiting like capture does), returns to the original scene, then prints. Add the Romanian string; extend test `handout()` (`ONLY=handout`) with a scene without a thumbnail that gets one.

## After that
- Maybe: a small flight badge on scene thumbnails (today the setting shows only on hover)
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; lift the fact card above the attribution chip; phone dock 93 px wider than its box
- Roadmap "Later": timeline board, whiteboard pages / PNG export, search inside scenes, sync, desktop updates

## Open questions for the owner
- Try the handout on the real machine: Edge "Save as PDF" and the Windows app's print dialog (Electron `window.print()` untested on Windows).
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber", handout = "material". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed (8-24 s per route) and slow/normal flight feel on the TV?
