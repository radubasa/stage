# Handoff - 2026-12-01

## Done this session
- 6e2ea0c Per-scene flight style (prompt 11, roadmap 10)
  - `72-scenes.js`: `FLY_NAMES`, `setSceneFly(i, v)` (normal = no value), `flyMenu()`; Library scene card has a Flight button (`fly` icon in `IP`, `.on` when not normal) with Slow / Normal / Cut.
  - `goScene` passes `fly: sc.fly` to `PaneHost.set`; map `apply()` uses `FLY.slow|normal` (`20-map.js`) or `jumpTo` for cut. `captureScene(true)` keeps `fly`.
  - Romanian strings, README, CLAUDE.md, decisions.md; `setSceneFly` on `window.Stage`.
  - Test `flight()` (`ONLY=flight`, ~30 s, 8 checks), screen `lib_flight.png`.

## State
- Tests: 183 PASS, 0 failures (full run ~17 min)
- Run tests with `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` on this machine (cp1252 console crash otherwise).
- Uncommitted: this file only
- Pushed: no (main is 15 commits ahead of origin)

## Next sub-step
Prompt 12 in notes/prompts.md: handout export (roadmap 11) - Library "Export handout" for a topic: print view, one page per scene (thumbnail, name, notes), browser print-to-PDF, no new library.

## After that
- Maybe: a small flight badge on scene thumbnails (today the setting shows only on hover)
- Maybe: "follow on entry" per route (saved), like Draw on entry
- Fix quiet.py/test output encoding (UTF-8 stdout in tests/test_web.py or quiet.py)
- Layers: click/hover on layer features (name card), undo for layer edits, reorder layers; cross-fade between year files
- Maybe: Romanian sample topics on first run when ui=ro
- Small: fact card GDP wording in ro; lift the fact card above the attribution chip; phone dock 93 px wider than its box
- Maybe: MapLibre stack-overflow flake

## Open questions for the owner
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
- Follow speed: 8-24 s per route (2.5 ms per km). Too fast or slow on the TV?
- Slow flight is speed .3 (up to 14 s), normal .7 (up to 6.5 s). Right feel on the TV?
