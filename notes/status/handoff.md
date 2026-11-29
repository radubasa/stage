# Handoff - 2026-11-29

## Done this session
- db385d8 Map: free text labels and arrows on routes (roadmap 3, prompt 3)
  - Text tool (`T` icon): click, type, Enter; Escape drops a new label; drag to move while the tool is on; double-click edits; empty text removes. `st.texts = [{ll, t, c}]`, `renderTexts()` / `editText()` in `20-map.js`; `.mtext` CSS = pin-label glass + colour edge.
  - Undo, Clear menu ("Clear text") and scene thumbnails (`72-scenes.js`) include texts.
  - Route tool "Arrows on new routes" switch -> `routes[i].arrow`; layer `ov-route-arrow` (line-placed symbol, spacing 170 px), images `ov-arr-<colour>` drawn by `arrowImg()` on `styleimagemissing`.
  - Sample "Who controls the straits": route arrows, "Black Sea" and "Aegean Sea" texts ("Sea of Marmara" dropped: it covered the Bosporus pin on a phone).
  - README map line, CLAUDE.md map notes, two lines in notes/decisions.md.

## State
- Tests: 80 PASS, 0 failures (7 new: write, Escape, drag, undo x2, arrow switch, sample render).
- Checked `tests/out/map_text.png`, `map_arrows.png`, `phone_map_text.png`. On the phone the short straits route shows no arrowhead (line shorter than the symbol spacing); fine for now.
- Uncommitted: none (after this handoff commit).
- Pushed: no. `main` is 4 commits ahead of `origin/main`.

## Next sub-step
Prompt 4 in `notes/prompts.md`: distance measuring tool (roadmap 4). Check the TV and phone screenshots.

## After that
- Owner's first live run -> `notes/status/live-run.md` -> prompt 1 (fixes)
- Roadmap 5: pin styles
- Maybe: arrows / dash toggle on an existing route by clicking it (now both only apply to new routes)

## Open questions for the owner
- Push `main` now?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
