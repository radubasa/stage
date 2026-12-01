# Handoff - 2026-12-01

## Done this session
- 3c243e5 Romanian review of menus, fact card, file panel, presenter
  - Static harvest (string literals in src/js vs STR_RO) found nothing missing; a browser walk in ro found English only where text sits in `translate="no"` or on a canvas.
  - tx() now wraps: presenter empty-notes hint and "End of the topic" (75-presenter.js), view fallback titles drawn on thumbnail cards (title() in 10/20/30/40/50/60), "Imported topic" and palette "Article" fallbacks (70-ui.js). New key 'Toggle attribution' (MapLibre control).
  - ro test: map style/clear and board background/colour menus, fallback panel title, presenter window (labels + Romanian hint). Screen: tests/out/ro_presenter.png.

## State
- Tests: 138 PASS, 0 failures (full run ~12 min; `ONLY=ro` ~1 min, 21 checks)
- Uncommitted: none (this file after commit)
- Pushed: no (main is 7 commits ahead of origin)
- A `python -m http.server 8766` started for the browser walk may still be running (stopping it was blocked); it is harmless, close it or reboot.

## Next sub-step
Prompt 8 in notes/prompts.md: load a GeoJSON/TopoJSON/KML file as a coloured map layer (`st.layers`). Check with a new test in tests/test_web.py and a screenshot.

## After that
- Maybe: Romanian sample topics on first run when ui=ro (samples stay English now)
- Small: fact card GDP in ro reads "$351 de miliarde" (more natural: "351 de miliarde de dolari"); fix quiet.py (encoding, background); lift the fact card above the attribution chip; phone dock is 93 px wider than its box
- Maybe: MapLibre stack-overflow flake; arrows/dash toggle on an existing route

## Open questions for the owner
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
