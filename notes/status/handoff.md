# Handoff - 2026-12-01

## Done this session
- 35f9686 Appearance + satellite placeholder fix
  - Library > Appearance (Automatic / Light / Dark, `stage.theme`) -> `Theme` in 00-core.js sets `html[data-paper]`.
  - Wiki, search, note use `--p-*` tokens (shell.html); dark wiki strips inline article colours, gives images a light backing.
  - Note panel has a light look in light mode (default Automatic: on a light Windows the note is now light).
  - Pitch repaints as a night pitch (`Theme.dark()` in 40-board.js paintBg/drawPitch; `Theme.apply()` repaints pitch boards).
  - Satellite: `ESRI_IMG` has `?blankTile=false`; missing tiles 404 and MapLibre shows the parent tile. 404s no longer count toward the EOX fallback.
  - 3 new checks (dark/light paper + stored setting, pitch darker, light note) + 1 (ESRI_IMG). `Theme`, `ESRI_IMG` in window.Stage. README, CLAUDE.md updated.

## State
- Tests: 117 PASS, 0 failures (screens: tests/out/dark_paper.png, light_note.png)
- Uncommitted: none (this file after commit)
- Pushed: no (main is 3 commits ahead of origin)
- quiet.py needs `PYTHONIOENCODING=utf-8` on the Windows console; full test run is now ~11 min, run it in the background.

## Next sub-step
Full Romanian UI (owner's choice). Plan: a `T(key)`/`t('English text')` helper + `STR.ro` dictionary in a new src/js/05-i18n.js; Library "Language" select (English / Romana) stored as `stage.ui`; translate shell.html static text (help dialog, dock titles) at boot by walking `[title]`, `[data-i18n]`; then menus, toolbars, toasts, TYPE_META names, Library, presenter. Check: a test that switches to ro and finds no English left in dock titles + help heading; screenshots in both languages, phone too. May need two sessions (shell + core views first, then the rest).

## After that
- Prompt 8 in notes/prompts.md: GeoJSON/TopoJSON/KML file as a coloured map layer (`st.layers`)
- Small: fix quiet.py encoding; lift the fact card above the attribution chip
- Maybe: MapLibre stack-overflow flake; arrows/dash toggle on an existing route

## Open questions for the owner
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
