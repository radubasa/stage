# Handoff - 2026-11-29

## Done this session
- Fixed map pins drifting when zooming (Suez, Ismailia, Djibouti...). Cause: a scene that changes map style *and* layout while the camera flies. The new style swaps MapLibre's camera object; the running `flyTo` kept copying its old camera (old panel width, e.g. 1005 px in an 785 px panel) back every frame, so DOM pins and the drawn map disagreed by up to ~100 px.
- Fix in `20-map.js`: `flyCam()` remembers the flight; on `projectiontransition` a running flight is restarted on the new camera; `fixSize()` on `moveend` resizes if the camera size still differs from the panel.
- Test: `map camera size matches its panel after a style + layout change`, `pins stay on their places when zooming out`.

## State
- Tests: all PASS (69), headless Chromium, mocks.
- Commit on branch `fix/map-pin-drift`; not pushed.

## Next sub-step
Follow `notes/roadmap.md` in order; the prompt for each session is in `notes/prompts.md`. First: merge this fix (prompt 0) and do the live run (roadmap item 1), then the self-drawing route (prompt 2).

## Open questions for the owner
- First live run on Windows/TV (real tiles, Wikipedia, DuckDuckGo) still pending; check the Red Sea topic there too.
