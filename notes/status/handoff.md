# Handoff - 2026-12-01

## Done this session
- a88367e Phone: dock fits the screen. Cause: `#lays` had an inline `display:flex` that beat `#dock .opt{display:none}`; moved to a CSS rule. Dock now 337 px at 390/360 px wide, buttons 44 px. Test `phone: dock fits the screen` + screenshot `tests/out/phone_dock.png` (dock not idle).

## State
- Tests: full run 201 PASS, 0 failures (~14 min)
- Uncommitted: this file only
- Pushed: no (main is 3 commits ahead of origin)

## Next sub-step
Phone: when controls show, the panel header chip (`.ph` title pill + zoom button) covers the first lines of a paper panel (note heading hidden in `tests/out/phone_dock.png`). Give paper views (note, wiki, search) enough top padding under the header on narrow panels (shell CSS, container query or `@media (max-width:600px)`), without a gap on the TV. Check: phone test that the note's first heading top is below the header chip's bottom; look at phone and TV screenshots.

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
