# Handoff - 2026-12-01

## Done this session
- 41b974f Year slider for map layers (prompt 9, roadmap 8 step 2)
  - `24-geo.js`: `featYear` reads start/end-like properties into `_y0`/`_y1`; `fileYear` reads a year from the file name (`world_1880`, `world_bc300`).
  - `syncLayers` filters dated features by `st.year` and shows only the latest year file at or before it (`snapPick`; others get a `['literal', false]` filter).
  - `yearBar()`: glass year + arrows + slider at the top of the map; the year stays when idle; `[` `]` step through `layerStops` (map `key()`).
  - Adding a year file moves to its year; dated features start at their earliest date.
  - historical-basemaps checked: GPL-3.0, one GeoJSON per year, no feature dates. Recorded in README and CLAUDE.md as suggested, not bundled or fetched.
  - Test `years()` (`ONLY=years`, ~2 min, 13 checks), fixtures `tests/data/world_1880.geojson`, `world_1920.geojson`, `dated.geojson`; screens `map_years.png`, `map_years_idle.png`, `phone_years.png`.

## State
- Tests: 164 PASS, 0 failures (full run ~15 min)
- Run tests with `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` on this machine: without it, test_web.py crashes printing a Romanian character (cp1252 console) after the first ro check.
- Uncommitted: none (this file and decisions.md after commit)
- Pushed: no (main is 11 commits ahead of origin)

## Next sub-step
Prompt 10 in notes/prompts.md: "Follow" on a map route (camera travels along it). Roadmap item 9.

## After that
- Fix quiet.py/test output encoding (set UTF-8 stdout in tests/test_web.py or quiet.py)
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; lift the fact card above the attribution chip; phone dock 93 px wider than its box
- Maybe: MapLibre stack-overflow flake; arrows/dash toggle on an existing route

## Open questions for the owner
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
