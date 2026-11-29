# Handoff - 2026-11-29

## Done this session
- Applied the pin-drift patch with `git am` on `fix/map-pin-drift`, then fast-forwarded `main`:
  - 29a1ca9 Map: keep pins on their places after a scene changes style and layout mid-flight (`flyCam()`, `fixSize()` in `20-map.js`, 2 new tests)
  - 29f9881 Notes: `notes/roadmap.md`, `notes/prompts.md`; CLAUDE.md backlog points to them
- Checked `tests/out/scene_0_1.png` and `scene_0_2.png`: pins sit on their places and on the route (Bab-el-Mandeb, Suez).
- Deleted `notes/stage-pin-fix-and-roadmap.patch`.

## State
- Tests: 69 PASS, 0 failures; "map camera size matches its panel" [785,785,880,880] and "pins stay on their places when zooming out" [0,0,0] pass.
- A Windows rebuild only changes the cache hash in `docs/index.html` and `docs/sw.js` (CRLF checkout), and `docs/app.js` comes out identical. Discarded, not committed.
- Uncommitted: none (after this handoff commit).
- Pushed: no. `main` is 3 commits ahead of `origin/main`; the owner decides on `git push`.

## Next sub-step
Owner: push `main`, then do the first live run (roadmap item 1, checklist in `notes/roadmap.md`) and write findings in `notes/status/live-run.md`. Next Claude session: prompt 1 in `notes/prompts.md`.

## After that
- Prompt 2: a route draws itself when a scene opens (roadmap 2)
- Prompt 3: text labels on the map and arrows on routes (roadmap 3)
- Prompt 4: distance measuring (roadmap 4)

## Open questions for the owner
- Push `main` now?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/` so the build hash matches between Windows and Linux?
