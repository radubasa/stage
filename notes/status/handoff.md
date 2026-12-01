# Handoff - 2026-12-01

## Done this session
- 8e559a8 Phone: note text starts below the header chip. `.note` top padding is `max(58px, 7%)` (no change on wide TV panels), `align-items:safe center` so overflow goes down, not up, and `.note-r` scrolls (hidden scrollbar) instead of clipping when even the smallest font size doesn't fit. Wiki and search already had 64 px top padding. Test `phone: note text starts below the header chip`.

## State
- Tests: full run 202 PASS, 0 failures (~14 min)
- Uncommitted: this file only
- Pushed: no (main is 4 commits ahead of origin)

## Next sub-step
Phone: the bottom of a note in the lower panel runs under the dock and the Edit button (`tests/out/phone_dock.png`, the "Choke point" line). Give `.note` a bottom padding that clears the dock when the panel is lifted: `max(7%, calc(var(--tbb,10px) + 8px))` or similar in `src/shell.html`, so `fit()` in `src/js/60-note-web.js` sizes the text to the visible area. Check: phone test that the note's last child bottom is above the dock top (when the dock is not idle); look at `phone_dock.png` and the TV note screenshots (`notes.png`, `light_note.png`) for unwanted gaps.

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
