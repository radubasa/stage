# Handoff - 2026-12-01

## Done this session
- 1ce8055 Follow on a map route (prompt 10, roadmap 9)
  - `20-map.js`: right-click or 450 ms hold on a route opens a menu (`routeAt` -> `routeMenu`): Follow route, Dashed, Arrows, Delete route (undoable).
  - `followRoute(i)`: `flyCam` to the start (pitch 50, zoom showing ~1/4 of the route), then per-frame `jumpTo` along the densified line, 8-24 s, bearing eased towards a look-ahead point (`lineWalk`, `lineAt`, `gcBearing`). `this.trip` while running; moveend skips `host.changed()` then.
  - Stops on Esc, any map mousedown/touch/wheel, orbit, `apply()` (`stopFollow`). Reduced motion frames the whole route at once.
  - Romanian strings, help line, README, CLAUDE.md, decisions.md. `densify` exported on `window.Stage`.
  - Test `follow()` (`ONLY=follow`, ~40 s, 11 checks), screen `map_follow.png`.

## State
- Tests: 175 PASS, 0 failures (full run ~15 min)
- Run tests with `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` on this machine (cp1252 console crash otherwise).
- Uncommitted: this file only
- Pushed: no (main is 13 commits ahead of origin)

## Next sub-step
Prompt 11 in notes/prompts.md: per-scene flight style (`scene.fly` = slow / normal / cut), set from the Library scene menu; map `apply()` uses it on scene open. Roadmap item 10.

## After that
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
