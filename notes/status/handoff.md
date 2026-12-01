# Handoff - 2026-12-01

## Done this session
- d1dd07d Map layers from files (prompt 8, step 1)
  - New `src/js/24-geo.js`: `parseGeo` (GeoJSON, TopoJSON, KML incl. MultiGeometry), `GeoFiles.get(id)` cache, map methods `syncLayers`, `addLayer`, `fitLayer`, `layerPanel`.
  - `st.layers = [{fileId, c, opacity, hidden?}]`; source `ov-L-<file id>` + fill/line/pt/lbl layers under `ov-area-glow`, re-added on every style load and in `apply()`.
  - Toolbar button (folded-map icon `mapl`) opens a panel: show/hide, colour, fill opacity, remove, add from library or a new file. Built on new `Menu.show(anchor, node)`.
  - A `.json` that is GeoJSON/TopoJSON is stored as a layer file, not imported as topics. `fileKind` = `geo`; `App.openFile`/drop send geo files to a map (`App.addLayer`); file panel shows "Show on a map".
  - Romanian strings added; ro test also checks the layer panel.
  - Test `layers()` (`ONLY=layers`, ~1 min, 12 checks) with fixtures in `tests/data/`; screens `map_layers.png`, `map_layers_panel.png`, `phone_layers.png`.

## State
- Tests: 151 PASS, 0 failures (full run ~14 min)
- Uncommitted: none (this file after commit)
- Pushed: no (main is 9 commits ahead of origin)

## Next sub-step
Prompt 9 in notes/prompts.md: year slider for map layers. First VERIFY the historical-basemaps (aourednik) licence (recalled as GPL-3.0) and data shape (recalled as one GeoJSON per year snapshot, e.g. `world_1880.geojson`, props NAME, SUBJECTO, PARTOF, BORDERPRECISION, not per-feature dates). So the slider likely needs both: a layer group of several year files (show the latest file <= year) and a filter for features with start/end properties (`['<=', ['get','start'], year]`). Record source + licence in README and CLAUDE.md before using any data. Save the year in `st`. Test with small fixtures in tests/data/.

## After that
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; fix quiet.py (encoding, background); lift the fact card above the attribution chip; phone dock 93 px wider than its box
- Maybe: MapLibre stack-overflow flake; arrows/dash toggle on an existing route

## Open questions for the owner
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
