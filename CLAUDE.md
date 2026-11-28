# Working on Stage

Stage is a presenting app for explaining geography, geopolitics and history: up to three panels (map/globe, Wikipedia, web search, whiteboard, note, file, web page) in switchable layouts, saved as **scenes** inside **topics** and stepped through while talking. It ships as a website (GitHub Pages, installable as an app, works on phones) and as a Windows app (Electron) built from the same files.

Owner: radubasa. He presents from a Windows laptop to a TV; phones are a second target. UI language and Wikipedia default: English. Design intent: Apple-like, calm, not bloated; controls fade out when idle.

## Golden rules

1. Edit `src/`, never `docs/` by hand. After any change run `npm run build`, and commit `docs/` together with the source; Pages serves `main` → `/docs`.
2. Run `npm test` before committing (headless Chromium, every outside service mocked in `tests/mocks.py`). Add checks to `tests/test_web.py` for new behaviour. Look at the screenshots in `tests/out/`.
3. No frameworks and no bundler. All `src/js/*.js` files are concatenated **in file-name order** into one IIFE (`docs/app.js`). They share one scope, so a name declared in one file is visible in all; order only matters for code that runs at load (only `90-main.js` calls `boot()`). `window.Stage` exposes internals for tests.
4. Pin library versions. MapLibre stays on **5.24.x**: 6.x ships ES modules only and needs a loader change. pdf.js stays on **3.11.174**: 4.x and later are ES modules only.
5. Text that comes from outside (Wikipedia, search, files, user input) goes in with `textContent` or `esc()`. Wikipedia HTML is parsed with `DOMParser` and stripped of scripts, styles and `on*` attributes before insertion (`30-wiki.js`).

## Commands

```bash
npm install
npm run build        # node tools/world.js (Natural Earth → build/world.js) && node tools/build.js (→ docs/)
npm run serve        # python3 -m http.server 8080 --directory docs
npm test             # python3 tests/test_web.py  (pip install playwright; playwright install chromium; or CHROME=/path)
bash tests/desktop_smoke.sh   # Linux + xvfb: starts the Electron app, checks DuckDuckGo pane (ELECTRON=/path/to/electron optional)
npm run pack:win     # installer/pack.mjs then makensis → installer/out/Stage-Setup.exe (~118 MB; not committed)
npm run icons        # redraw assets/icons with Pillow
```

## Architecture

**Shell.** `src/shell.html` has every style and the static markup: `#stage` (panels), `#dock` (bottom bar), `#palette` (search box), `#lib` (library drawer), `#help`, `#banner`, `#toast`, `#ink` (drawing layer). `tools/build.js` swaps the placeholders `<!--LIB_SCRIPTS-->`, `<!--MAPLIBRE_CSS-->` and `<!--BODY_SCRIPTS-->` for local files in `docs/vendor/`. Fonts are bundled (Inter); nothing loads from a CDN.

**State** (`10-layout.js`): `App = { layout, ratios, panes[3], focus, zoomed, topics, topicId, sceneIdx, color, lang }`. There are always three `PaneHost`s; the layout decides how many are visible. `computeRects()` gives panel rectangles; on a portrait phone, columns become rows. `relayout()` moves panels with CSS transitions, adds `#stage.animating` for 560 ms, then fires a `stage-settled` event. Heavy views (map, board, note) **skip resizing while animating** and resize once on `stage-settled`; this is what keeps layout changes smooth. Keep that pattern for any new heavy view.

**Views.** `VIEWS[type]` is a class: `constructor(host, state)`, `serialize()` (plain JSON for scenes), `apply(state, {animate})` (same type, new state: animate instead of rebuild), `title()`, optional `key(e)` (return `true` if it used the key), `syncToolbar()`, `destroy()`. Call `host.changed()` after user edits (saves live state, refreshes the title). Toolbars are `.tb.glass.chrome` at the bottom of a panel. `--tbb` lifts them above the dock when they would overlap, and container queries shrink them in narrow panels. Types: `empty`, `map`, `wiki`, `search`, `board`, `note`, `file`, `web`. `defaultState(kind)` and `TYPE_META` list them; the panel menu and the empty-panel chooser read from there.

**Topics and scenes** (`70-ui.js`): a scene is `{id, name, layout, ratios, panes:[state,state,state]}`. `captureScene(update)`, `goScene(i)` and `stepScene(±1)`. Saved in `localStorage` keys `stage.topics`, `stage.live` (current stage) and `stage.lang`; a failed write shows a toast. Files and board pictures go in IndexedDB `stage-files` (`FileDB` in `00-core.js`); scenes refer to them by id. Export/import is JSON with topics only.

**Choosing a panel for new content:** `targetPane(type)` prefers a visible panel of the same type, then an empty one, then a non-map panel (it never replaces the map with an article), and widens a single-map layout to `focus`.

**Map** (`20-map.js`). MapLibre GL 5.24.1 with globe projection and sky/atmosphere.
- Styles come from `baseStyle(kind, labels, proj)`. **atlas/night:** Natural Earth countries (`ov-world` source, `promoteId: 'code'`, where code is the ISO numeric id like `'642'`, or `X-Name` for places without one), graticule and label points; past zoom about 5, OpenFreeMap vector layers (water, roads, borders, places) fade in. **satellite:** Esri World Imagery plus Esri reference labels; after 6 tile errors it switches to EOX Sentinel-2 cloudless (`SAT_FALLBACK`). **streets:** the OpenFreeMap `liberty` style.
- The overlays get added again on every `style.load`: `ov-paint` (country colours through feature-state `c`), `ov-hover`, `ov-area` (outline of a searched place, from Nominatim), `ov-areas` (drawn polygons), `ov-routes` (great-circle densified by `densify()`), `ov-draft`. Pins are DOM markers.
- Camera framing travels between screens: a saved `cam.h` (the panel's short side) shifts the zoom by `log2(now/h)` (`fitZoom`).
- **Gotchas:** never pass `duration: undefined` to `flyTo`/`fitBounds` (MapLibre turns it into NaN, crashes the render loop and the map stops for good), so spread `{duration:0}` only when needed. Turn terrain off before `setStyle` (`swapStyle()`), or a style change while terrain is on throws `shaderPreludeCode`. Glyphs come from OpenFreeMap; if they fail, MapLibre draws labels with local fonts.

**Wikipedia** (`30-wiki.js`): `action=parse` (HTML) plus REST `page/summary` (hero image, description, coordinates), both with `origin=*` for CORS. The reader drops reference, see-also and navbox sections, rewrites `/wiki/` links to load in place and opens other links outside.

**Web search** (`65-search.js`): `DESKTOP = window.stageDesktop`. In the Windows app, web panels are `<webview>`s (no frame restrictions) and search loads DuckDuckGo directly. In browsers DuckDuckGo refuses iframes, so the panel builds its own results: Wikipedia `list=search`, Wikimedia Commons image search (lightbox) and Photon places, plus a link to full DuckDuckGo results. `makeFrame(url)` picks `<webview>` or a sandboxed `<iframe>`.

**Whiteboard** (`40-board.js`): virtual 1600×1000 board, letterboxed into the panel. Items live in `st.strokes`: `pen`, `hl`, `arrow` (freehand), `sarrow`, `line`, `rect`, `ellipse` (`f` = filled, `d` = dashed), `text`, `note` (sticky, `W`/`H`), `img` (`id` in FileDB, `W`/`H`). `drawStroke()` also draws the whole-screen ink layer. The background is drawn once per size into an off-screen canvas (`paintBg`). The pitch uses metres (105×68) for players (`st.teams`, `st.ball`). The world background is equirectangular, latitudes 85°N to 62°S; rings that cross the date line are unwrapped and drawn three times inside a clip. Undo is a stack of small records.

**Desktop app** (`desktop/main.js`): Electron 45.3.3. A `stage://app/` custom protocol (standard and secure, so localStorage, workers and fetch work) serves `desktop/app/`, a copy of `docs/` without `sw.js` made by `installer/pack.mjs`. Web panels use `<webview>` with a locked-down `will-attach-webview`. A web panel's pop-ups open in the same panel; the main window's pop-ups open in the default browser. Frame-blocking headers are stripped for sub-frames. `preload.js` exposes only `window.stageDesktop = {isDesktop, platform, openExternal}`. `STAGE_SMOKE=/path/prefix` runs a self-test and quits. `Stage.exe` gets its icon and version info from `resedit` (no Wine needed); the NSIS installer is per-user, with Start-menu and desktop shortcuts and an uninstaller. It isn't code-signed.

**Website extras:** `docs/manifest.webmanifest`, and a stale-while-revalidate service worker (`sw.js`, cache name = build hash, same-origin files only). The install prompt is caught in `Install` (`70-ui.js`) and offered in the Library. The service worker isn't registered in the desktop app or the Claude preview.

**Outside services used** (all CORS-friendly, no keys): `*.wikipedia.org` (API), `commons.wikimedia.org`, `upload.wikimedia.org` (images), `photon.komoot.io` (place autocomplete), `nominatim.openstreetmap.org` (outlines; keep requests light, at most about 1 per second), `tiles.openfreemap.org` (vector tiles, styles, glyphs), `server.arcgisonline.com` (imagery and labels), `tiles.maps.eox.at` (fallback imagery), `s3.amazonaws.com/elevation-tiles-prod` (terrain). DuckDuckGo is opened only as a page.

## Conventions

- One look everywhere: dark stage `#050506`, graphite glass (`.glass`), accent `#0a84ff`, Inter/SF type. Icons are stroke paths in `IP` (`00-core.js`, 24-unit grid), used through `icon(name)`.
- Colours for drawing are in `COLORS`/`COLOR_NAMES`. `App.color` is shared by the map tools, the board and the ink layer.
- Every control needs a `title`. Shortcuts go in `onKey` (global) or a view's `key(e)`, and must not clash with the global keys `S D L C F B G O 1–5 / ? ← →`. List new ones in the help dialog (`#help` in the shell) and in README.
- Use `toast()` for short feedback; never `alert/confirm/prompt` (the Claude preview blocks them). Destructive actions ask inline (Library "Delete?") or can be undone.
- Use `reduceMotion()` for animation and keep motion purposeful.
- Mac/PC key names: `MOD` (`⌘` or `Ctrl+`).

## Known limitations

- The Windows build is tested on Linux (Electron smoke test), not yet on real Windows. Wikipedia, DuckDuckGo and tiles have been tested only with mocks in CI; the first live run happens on the owner's machine.
- No auto-update for the Windows app. Rebuild and reinstall; the installer closes a running copy first.
- Website, installed website app and Windows app keep separate data (different origins); there's no sync.
- PowerPoint and Keynote files must be exported to PDF.
- On the website, sites that forbid embedding (Google, DuckDuckGo, most news sites) open in a browser tab; only the Windows app shows them inside panels.

## Backlog (good next steps)

1. **Presenter view** on a second screen: current and next scene, speaker notes per scene, timer (`window.open` + `BroadcastChannel`; in Electron a second `BrowserWindow`).
2. **Map storytelling:** animate a route being drawn; text labels on the map without a pin; distance measuring; arrows on routes.
3. **Historical borders:** load GeoJSON/KML/TopoJSON files (for example from the `historical-basemaps` project) as coloured layers with a year slider.
4. **Timeline board** with a real date scale and events placed automatically from a list; link an event to a scene.
5. **Whiteboard:** several pages per board, lasso multi-select, snapping, layer order (front/back), copy and paste of items, an export to PNG.
6. **Library:** scene thumbnails, drag to reorder, search inside scenes, duplicate scenes.
7. **Sync between website and Windows app:** a topics file in `Documents\Stage` read by the desktop app, or a GitHub Gist.
8. **Desktop updates:** load the hosted site when online with the bundled copy as fallback, or GitHub Releases + electron-updater; code signing to remove the SmartScreen prompt.
9. **Wikipedia:** a section list (table of contents), highlighting a sentence while talking, "add picture to board".
10. **Phone:** swipe between panels, bigger touch targets in panel toolbars.
