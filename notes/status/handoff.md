# Handoff - 2026-12-01

## Done this session
- bd3952c Romanian interface (Library > Language: English / Romana, `stage.ui`)
  - src/js/05-i18n.js: `I18n` MutationObserver translates text nodes + title/aria-label/placeholder that exactly match a key; `tx()` for values, `txn()` for counts ("21 de scene"). Outside text under `translate="no"`; editable fields skipped. Switching reloads (`liveNow()` saves first); other window follows via `storage` event.
  - src/js/06-strings-ro.js: ~400 strings. Facts/distances use the UI locale (fmtBig: "19,3 milioane").
  - Templated strings converted to tx() in dock, library, palette, overview, notes, presenter, toasts, wiki/file errors, pin menu.
  - 13 new checks (`ONLY=ro python tests/test_web.py` runs just these, ~1 min). Screens: tests/out/ro_library.png, ro_stage.png, ro_phone*.png. README + CLAUDE.md updated.

## State
- Tests: 130 PASS, 0 failures
- Uncommitted: none (this file after commit)
- Pushed: no (main is 5 commits ahead of origin)
- Don't run two test runs at once: they share port 8765 and time out. quiet.py in background gave empty output; run detached (PowerShell Start-Process) or foreground.

## Next sub-step
Review Romanian in places the test doesn't open: menus (pane menu, map style/clear/pin menus, board background/shapes/teams), fact card, PDF view, presenter window (#presenter). Open each in ro (harvest script idea: walk DOM, list text where `Stage.I18n.look(s)` is null but looks English), add missing keys to 06-strings-ro.js, extend the ro test with a menu + presenter check.

## After that
- Maybe: Romanian sample topics on first run when ui=ro (samples are data, stay English now)
- Prompt 8 in notes/prompts.md: GeoJSON/TopoJSON/KML file as a coloured map layer (`st.layers`)
- Small: fix quiet.py (encoding, background); lift the fact card above the attribution chip; phone dock is 93 px wider than its box (also in English)
- Maybe: MapLibre stack-overflow flake; arrows/dash toggle on an existing route

## Open questions for the owner
- Wording check: "scene" = "scenă", the stage area = "ecran", no topic = "Mod liber". OK?
- Default appearance Automatic makes the note light on a light Windows. Keep, or default to Dark?
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`?
