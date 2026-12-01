# Handoff - 2026-12-01

## Done this session
- 889f85e Map: atlas/night fixed near the poles
  - Cause: world-atlas rings are spherical (for d3); MapLibre is planar. Russia's Chukotka ring crossed +-180 and painted a band round the Arctic (65-69N; Wrangel too); Antarctica was a pole ring with the coast as a "hole" (wedge + hole at the pole).
  - `worldFC()` -> `planarWorld()`: unwraps longitudes (geojson-vt wraps past +-180), closes pole-circling rings along the pole, drops the degenerate pole ring.
  - `borders` layer now uses `ov-borders` = `bordersFC()` (topojson mesh, split at |lat|>89.9, unwrapped): each border once, no closure lines.
  - `arctic` fill (ocean colour, 84-90N) under the land: past zoom 5.6 the bg turns land-coloured and tiles stop at 85N.
  - `worldFC`, `bordersFC` in `window.Stage`; 1 new check (planar rings/borders, Antarctica reaches -90). CLAUDE.md Map section updated.
  - Known leftover: highlighting/painting Antarctica shows a short outline along 180E from the coast to the pole (ov-hover/ov-paint-line use the polygons).

## State
- Tests: 113 PASS, 0 failures (first run hit the MapLibre stack-overflow flake once; rerun clean).
- Uncommitted: none (this file after commit)
- Pushed: no
- quiet.py needs `PYTHONIOENCODING=utf-8` on the Windows console.

## Next sub-step
Prompt 8 in `notes/prompts.md` (roadmap 8, step 1): load a GeoJSON/TopoJSON/KML file from the File library as a coloured map layer (`st.layers`). Reuse `planarRing`/`unwrapLine` from 20-map.js for antimeridian-crossing input.

## After that
- Small: fix quiet.py encoding; lift the fact card above the attribution chip
- Maybe: the MapLibre stack-overflow flake (log the test step with the page error)
- Maybe: arrows / dash toggle on an existing route by clicking it

## Open questions for the owner
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
- Fact card uses Wikidata's live values; GDP assumed USD (almost always true there). OK?
