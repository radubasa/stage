# Handoff - 2026-11-29

## Done this session
- Pushed `main` (up to 8be9f61) on the owner's word.
- df57441 Map: routes can draw themselves when a scene opens (roadmap 2, prompt 2)
  - `routes[i].anim`; `playRoutes()` / `stopRoutes()` / `cutLine()` / `lineLen()` in `20-map.js`; routes draw one after another (1.3-3 s each, scaled by length) after flight + `stage-settled` + style load.
  - Per-frame `setData`, not `line-gradient` (no per-route colour, needs `lineMetrics`).
  - Reduced motion, any edit (`snap()`), `apply()` or destroy show routes complete.
  - "Draw on entry" switch in the route tool (icon `drawon`): sets/clears `anim` on every route in the panel and on new ones; plays a preview when turned on.
  - `Thumbs.ready` waits on `routesDone` so thumbnails show full routes.
  - Sample: Suez + Cape animate in "Two sea roads", Cape only in "The long way round".
  - README map line and CLAUDE.md map notes updated.

## State
- Tests: 73 PASS, 0 failures (4 new: grow and end complete, thumbnail waits, reduced motion, toggle).
- Checked `tests/out/route_draw.png` (mid-draw, Suez line past Singapore) and `overview.png` (thumbnail shows both routes complete).
- Uncommitted: none (after this handoff commit).
- Pushed: no. `main` is 2 commits ahead of `origin/main`.

## Next sub-step
Prompt 3 in `notes/prompts.md`: text labels on the map (`st.texts`) and arrows on routes (`routes[i].arrow`). Check the TV and phone screenshots.

## After that
- Prompt 4: distance measuring (roadmap 4)
- Owner's first live run -> `notes/status/live-run.md` -> prompt 1 (fixes)
- Roadmap 5: pin styles

## Open questions for the owner
- Push `main` now?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (Some `src/js` files have CRLF in the working copy on Windows.)
- Older saved Red Sea topics keep their routes without `anim`; turn it on with the route tool's "Draw on entry" switch if wanted.
