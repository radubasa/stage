# Working on Stage

Stage is a presenting app for explaining geography, geopolitics and history: up to three panels (map/globe, Wikipedia, web search, whiteboard, note, file, web page) in switchable layouts, saved as **scenes** inside **topics** and stepped through while talking. It ships as a website (GitHub Pages, installable as an app, works on phones) and as a Windows app (Electron) built from the same files.

Owner: radubasa. He presents from a Windows laptop to a TV; phones are a second target. UI language and Wikipedia default: English. Design intent: Apple-like, calm, not bloated; controls fade out when idle.

## Golden rules

1. Edit `src/`, never `docs/` by hand. After any change run `npm run build`, and commit `docs/` together with the source; Pages serves `main` → `/docs`.
2. Run `npm test` before committing (headless Chromium, every outside service mocked in `tests/mocks.py`). Add checks to `tests/test_web.py` for new behaviour. Look at the screenshots in `tests/out/`.
3. No frameworks and no bundler. All `src/js/*.js` files are concatenated **in file-name order** into one IIFE (`docs/app.js`). They share one scope, so a name declared in one file is visible in all; order only matters for code that runs at load (only `90-main.js` calls `boot()`). `window.Stage` exposes internals for tests.
4. Pin library versions. MapLibre stays on **5.24.x**: 6.x ships ES modules only and needs a loader change. pdf.js stays on **3.11.174**: 4.x and later are ES modules only.
5. Text that comes from outside (Wikipedia, search, files, user input) goes in with `textContent` or `esc()`. Wikipedia HTML is parsed with `DOMParser` and stripped of scripts, styles and `on*` attributes before insertion (`30-wiki.js`).

## Rules

- Ask first before installing software, changing system/registry settings, formatting or deleting outside the repo, downloading over 1 GB, or running `git push`.
- File and folder names are ASCII only (no ă â î ș ț). UTF-8 text inside files is fine.
- Never hand-edit `docs/` or `docs/vendor/`: fix `src/` or `tools/build.js`. Vendor files come from pinned `node_modules` versions.
- Every new outside data set or service gets a line in README (source, license, attribution) and in "Outside services used" below; keep it key-free and CORS-friendly.
- Never read big files into context (`docs/app.js`, `docs/vendor/*`, `docs/data/world.js`, test logs): grep, or inspect with a script (counts, structure, a few lines).
- Work in small steps: build, run the tests, look at the screenshots, commit after each passing step with a clear message (source + `docs/` together).
- Unsure about a tool's flags or formats (MapLibre, pdf.js, Electron, Playwright)? Check its official docs for the pinned version first.
- Keep it slick: every change should leave the app calm, fast and usable on the TV and on a phone. Check `tests/out/` screenshots for both.

## Session economy (keep the context small; every message re-reads all of it)

- One sub-step per session: work, `/handoff` (skill in `.claude/skills/handoff`), owner runs `/clear`, next session "continue per notes/status/handoff.md". The SessionStart hook (`tools/session/facts.py`) prints branch, commits, dirty files and the handoff head.
- Settled decisions live in `notes/decisions.md`; don't re-open them unless the owner asks. (`notes/`, not `docs/`: `docs/` is wiped by every build.)
- Grep or read line ranges before reading whole files; this file's Backlog is the plan, read only the item being worked on.
- Long command output goes through `node tools/py.js tools/session/quiet.py -- <cmd>` (build, tests, smoke test, pack): failures + summary only, full log in `.claude/state/last_run.log`.
- Subagents: `model: haiku` for searching/reading, `model: sonnet` for routine edits and test runs; keep the main session for design and decisions.
- Stop background processes (servers, Electron, browsers) when a step is done.
- When the context warning fires: finish the smallest green piece, then `/handoff`.

## Commands

```bash
npm install
npm run build        # node tools/world.js (Natural Earth → build/world.js) && node tools/build.js (→ docs/)
npm run serve        # python -m http.server 8080 --directory docs (via tools/py.js: python3, python or py)
npm test             # tests/test_web.py via tools/py.js (pip install playwright; playwright install chromium; or CHROME=/path)
node tools/py.js tools/session/quiet.py -- npm test   # same, quiet: failures + summary, log in .claude/state/last_run.log
bash tests/desktop_smoke.sh   # Linux + xvfb: starts the Electron app, checks DuckDuckGo pane (ELECTRON=/path/to/electron optional)
npm run pack:win     # installer/pack.mjs then makensis → installer/out/Stage-Setup.exe (~118 MB; not committed)
npm run icons        # redraw assets/icons with Pillow
```

## Architecture

**Shell.** `src/shell.html` has every style and the static markup: `#stage` (panels), `#dock` (bottom bar), `#palette` (search box), `#lib` (library drawer), `#help`, `#banner`, `#toast`, `#ink` (drawing layer). `tools/build.js` swaps the placeholders `<!--LIB_SCRIPTS-->`, `<!--MAPLIBRE_CSS-->` and `<!--BODY_SCRIPTS-->` for local files in `docs/vendor/`. Fonts are bundled (Inter); nothing loads from a CDN.

**State** (`10-layout.js`): `App = { layout, ratios, panes[3], focus, zoomed, topics, topicId, sceneIdx, color, lang }`. There are always three `PaneHost`s; the layout decides how many are visible. `computeRects()` gives panel rectangles; on a portrait phone, columns become rows. `relayout()` moves panels with CSS transitions, adds `#stage.animating` for 560 ms, then fires a `stage-settled` event. Heavy views (map, board, note) **skip resizing while animating** and resize once on `stage-settled`; this is what keeps layout changes smooth. Keep that pattern for any new heavy view.

**Views.** `VIEWS[type]` is a class: `constructor(host, state)`, `serialize()` (plain JSON for scenes), `apply(state, {animate})` (same type, new state: animate instead of rebuild), `title()`, optional `key(e)` (return `true` if it used the key), `syncToolbar()`, `destroy()`. Call `host.changed()` after user edits (saves live state, refreshes the title). Toolbars are `.tb.glass.chrome` at the bottom of a panel. `--tbb` lifts them above the dock when they would overlap, and container queries shrink them in narrow panels. Types: `empty`, `map`, `wiki`, `search`, `board`, `note`, `file`, `web`. `defaultState(kind)` and `TYPE_META` list them; the panel menu and the empty-panel chooser read from there.

**Topics and scenes** (`70-ui.js`): a scene is `{id, name, layout, ratios, panes:[state,state,state], notes?, fly?}` (`notes` is optional plain text; old scenes have none; `fly` = `slow`/`cut`, absent = normal, set from the scene card's Flight menu via `setSceneFly` in `72-scenes.js`; `goScene` passes it to `set(..., {fly})` and map `apply()` uses `FLY[fly]` or `jumpTo` for cut). `captureScene(update)`, `goScene(i)` and `stepScene(±1)`. Saved in `localStorage` keys `stage.topics`, `stage.live` (current stage) and `stage.lang`; a failed write shows a toast. Files and board pictures go in IndexedDB `stage-files` (`FileDB` in `00-core.js`); scenes refer to them by id. Export/import is JSON with topics only.

**Scene thumbnails, reorder, overview** (`72-scenes.js`): `Thumbs` stores a ~320 px JPEG per scene in FileDB as `{id:'thumb-<scene id>', thumb:<scene id>, blob}`; `FileDB.list()` leaves these out (use `FileDB.all()` to see them). `captureScene` calls `Thumbs.capture(id)`, `goScene` calls `Thumbs.ensure(id)` (only when missing); both wait for the layout animation, map `idle` and PDF render, and give up if the stage has moved to another scene. `stageThumb()` draws each visible pane: map via one `triggerRepaint()` and a copy inside the `render` event (no `preserveDrawingBuffer`), board/PDF/image/video canvases or elements, and an icon + title card for everything else. Scene changes go through `moveScene`, `duplicateScene`, `deleteScene`, `deleteTopic` (they clean up thumbnails); `Thumbs.sweep()` removes orphans 5 s after boot. The Library scene grid reorders by drag (`initSceneDrag`: mouse after 6 px, touch after a 320 ms hold) or Alt+arrows. `Overview` (⇧O) is a full-screen grid; while it is open `onKey` hands every key to `Overview.key`.

**Handout** (`Handout` in `72-scenes.js`): Library scenes header button / palette "Export handout" builds `#handout` (one `.ho-p` per scene: thumbnail or `sceneGlyph`, name, notes as text), adds `body.printing` and calls `window.print()`; `afterprint` clears it. Print CSS is the `@media print` block in the shell.

**Speaker notes and presenter view** (`75-presenter.js`): `Notes` is the glass editor above the dock (⇧N); it writes `scene.notes` of the scene it was opened on and calls `Topics.save()`. `Presenter` (main window) talks over `BroadcastChannel('stage-presenter')`: it answers `{type:'hello'}` and pushes `{type:'state', topic, idx, count, name, notes, next, prev}` from every `Dock.sync()`; `{type:'next'|'prev', key}` steps the stage (`key: true` lets a focused PDF flip pages first, like a clicker on the stage). The state also carries `sid`, `nextId`, layouts, `tid` and `dur`: the presenter shows current/next thumbnails straight from FileDB (`{type:'thumb', id}` after `Thumbs.put` makes it reload, via `FileDB.forget`), a topic target `t.dur` in minutes (timer amber in the last 10 %, red past it; set with `{type:'dur', tid, min}`), and notes typed there come back as `{type:'notes', sid, text}`, saved by scene id. The presenter window is the same `index.html` opened with `#presenter`: `90-main.js` runs `PresenterWin.boot()` instead of `boot()`, and `body.pv` hides everything else. Website: `window.open` (⇧P). Desktop: `stageDesktop.openPresenter()` → IPC `open-presenter` → a second `BrowserWindow` without preload, on the other display when there is one.

**Choosing a panel for new content:** `targetPane(type)` prefers a visible panel of the same type, then an empty one, then a non-map panel (it never replaces the map with an article), and widens a single-map layout to `focus`.

**Map** (`20-map.js`). MapLibre GL 5.24.1 with globe projection and sky/atmosphere.
- Styles come from `baseStyle(kind, labels, proj)`. **atlas/night:** Natural Earth countries (`ov-world` source, `promoteId: 'code'`, where code is the ISO numeric id like `'642'`, or `X-Name` for places without one), graticule and label points (`worldFC()` makes world-atlas's spherical rings planar: longitudes unwrapped across ±180, Antarctica closed along the South Pole; borders come from `bordersFC()`, the topology mesh, so closures never show; an `arctic` ocean cap covers 84–90°N); past zoom about 5, OpenFreeMap vector layers (water, roads, borders, places) fade in. **satellite:** Esri World Imagery (`?blankTile=false`: missing tiles are 404s, so MapLibre shows the parent tile instead of the grey "Map data not yet available" one; those 404s carry no CORS header, so the browser reports them as failed fetches with status 0) plus Esri reference labels; imagery goes to zoom 20. Only when Esri has never delivered a tile (`SAT_OK` false) do 6 tile errors switch to EOX Sentinel-2 cloudless (`SAT_FALLBACK`, max zoom 14, far coarser). `setSourceTileLodParams(7, 6)` on `sat`/`ref` loads sharper tiles when the map is tilted. **streets:** the OpenFreeMap `liberty` style.
- The overlays get added again on every `style.load`: `ov-paint` (country colours through feature-state `c`), `ov-hover`, `ov-area` (outline of a searched place, from Nominatim), `ov-areas` (drawn polygons), `ov-routes` (great-circle densified by `densify()`), `ov-draft`. Pins are DOM markers: `{ll, label, c, kind?, size?, minZoom?}` (`PIN_KINDS`; no kind = plain dot), edited from `pinMenu()` (right-click or 450 ms hold); `pinVis()` on `zoom` hides pins below their `minZoom`.
- Free map text is `st.texts = [{ll, t, c}]` (DOM markers like pins, `renderTexts()`/`editText()`; draggable only with the Text tool). Routes with `arrow: true` get line-placed arrowheads (`ov-route-arrow`), images `ov-arr-<colour>` made on `styleimagemissing` so they survive style changes.
- Measure tool: clicks fill `this.draft` (the `ov-draft` line, with a dark `ov-draft-case` under it); `measureChip()` is a glass DOM marker at the last point showing `gcDist()` (haversine, km) via `fmtDist()` (km or nmi, session-wide `MUNIT`). Keep adds a plain route and an `st.texts` label with the distance (one undo step). Esc clears, a second Esc leaves the tool.
- Routes with `anim: true` draw themselves one after another when a scene opens (`playRoutes()`: waits for the flight, the layout and the style, then a per-frame `setData` of lines cut by `cutLine()`; `line-gradient` can't take per-route colours). Any edit, `apply()` or reduced motion ends it complete (`stopRoutes()`); `Thumbs.ready` waits on `routesDone`. The route tool's "Draw on entry" switch sets it for every route in the panel.
- Route menu and Follow: right-click or a 450 ms hold on a route (`routeAt` → `routeMenu`: Follow, dashed, arrows, delete). `followRoute(i)` flies to the start with `flyCam`, then walks the densified line with per-frame `jumpTo` (`lineWalk`/`lineAt`, bearing eased towards a look-ahead point via `gcBearing`); `this.trip` is set while it runs (moveend skips `host.changed()`). Esc, any map mousedown/touch/wheel, orbit, `apply()` stop it (`stopFollow`); reduced motion frames the whole route.
- Country fact card (`22-facts.js`, `factAt`/`openFact` in the map): a plain click on a country with no tool and zoom ≤ 7 opens a glass DOM marker after 280 ms (a double-click cancels it); `placeFact()` measures it and keeps it inside the panel, clear of the attribution chip, the toolbar and the dock. `Facts.get(code, name)` asks Wikidata by ISO numeric code (P299; `X-` places by English article) and caches the promise per language. Esc, a click elsewhere, a tool, `apply()` close it (`closeFact()`).
- Year slider (`24-geo.js`): `st.year` on a map. `parseGeo` gives features `_y0`/`_y1` from start/end-like properties (`Y0_KEYS`/`Y1_KEYS`, `featYear`); a file without them gets `year` from its name (`fileYear`: `world_1880`, `world_bc300`). `syncLayers` filters dated features by the year and shows only the latest year snapshot ≤ year (`snapPick`; the others get a never-true filter). `yearBar()` is the glass year + slider at the top of the map (year stays when idle); `[`/`]` step through `layerStops`. Suggested data: historical-basemaps (GPL-3.0), never bundled or fetched; the user downloads files.
- Map layers from files (`24-geo.js`): `st.layers = [{fileId, c, opacity, hidden?}]`; the file (GeoJSON, TopoJSON, KML; `fileKind` = `geo`, a `.json` that is GeoJSON is stored, not imported as topics) stays in FileDB, `GeoFiles.get(id)` caches the parsed FeatureCollection (`parseGeo`; every feature gets `_label` from name/NAME/title). `syncLayers()` (from `addOverlays` and `apply`) adds source `ov-L-<file id>` with `-fill`/`-line`/`-pt`/`-lbl` layers under `ov-area-glow` and removes stale ones. The toolbar panel (`layerPanel`, built on `Menu.show`) shows/hides, recolours, sets fill opacity, removes. `App.openFile` sends geo files to a map (`App.addLayer`).
- Camera framing travels between screens: a saved `cam.h` (the panel's short side) shifts the zoom by `log2(now/h)` (`fitZoom`).
- **Gotchas:** never pass `duration: undefined` to `flyTo`/`fitBounds` (MapLibre turns it into NaN, crashes the render loop and the map stops for good), so spread `{duration:0}` only when needed. Turn terrain off before `setStyle` (`swapStyle()`), or a style change while terrain is on throws `shaderPreludeCode`. Glyphs come from OpenFreeMap; if they fail, MapLibre draws labels with local fonts. A new style swaps MapLibre's camera object on load (`projectiontransition`); a `flyTo` already running keeps writing its old camera back, old panel size included, so pins drift on zoom. Start flights with `flyCam()` (restarts them on the new camera) and let `fixSize()` on `moveend` catch the rest.

**Wikipedia** (`30-wiki.js`): `action=parse` (HTML) plus REST `page/summary` (hero image, description, coordinates), both with `origin=*` for CORS. The reader drops reference, see-also and navbox sections, rewrites `/wiki/` links to load in place and opens other links outside.

**Web search** (`65-search.js`): `DESKTOP = window.stageDesktop`. In the Windows app, web panels are `<webview>`s (no frame restrictions) and search loads DuckDuckGo directly. In browsers DuckDuckGo refuses iframes, so the panel builds its own results: Wikipedia `list=search`, Wikimedia Commons image search (lightbox) and Photon places, plus a link to full DuckDuckGo results. `makeFrame(url)` picks `<webview>` or a sandboxed `<iframe>`.

**Whiteboard** (`40-board.js`): virtual 1600×1000 board, letterboxed into the panel. Items live in `st.strokes`: `pen`, `hl`, `arrow` (freehand), `sarrow`, `line`, `rect`, `ellipse` (`f` = filled, `d` = dashed), `text`, `note` (sticky, `W`/`H`), `img` (`id` in FileDB, `W`/`H`). `drawStroke()` also draws the whole-screen ink layer. The background is drawn once per size into an off-screen canvas (`paintBg`). The pitch uses metres (105×68) for players (`st.teams`, `st.ball`). The world background is equirectangular, latitudes 85°N to 62°S; rings that cross the date line are unwrapped and drawn three times inside a clip. Undo is a stack of small records.

**Desktop app** (`desktop/main.js`): Electron 45.3.3. A `stage://app/` custom protocol (standard and secure, so localStorage, workers and fetch work) serves `desktop/app/`, a copy of `docs/` without `sw.js` made by `installer/pack.mjs`. Web panels use `<webview>` with a locked-down `will-attach-webview`. A web panel's pop-ups open in the same panel; the main window's pop-ups open in the default browser. Frame-blocking headers are stripped for sub-frames. `preload.js` exposes only `window.stageDesktop = {isDesktop, platform, openExternal}`. `STAGE_SMOKE=/path/prefix` runs a self-test and quits. `Stage.exe` gets its icon and version info from `resedit` (no Wine needed); the NSIS installer is per-user, with Start-menu and desktop shortcuts and an uninstaller. It isn't code-signed.

**Website extras:** `docs/manifest.webmanifest`, and a stale-while-revalidate service worker (`sw.js`, cache name = build hash, same-origin files only). The install prompt is caught in `Install` (`70-ui.js`) and offered in the Library. The service worker isn't registered in the desktop app or the Claude preview.

**Outside services used** (all CORS-friendly, no keys): `*.wikipedia.org` (API), `commons.wikimedia.org`, `upload.wikimedia.org` (images), `photon.komoot.io` (place autocomplete), `nominatim.openstreetmap.org` (outlines; keep requests light, at most about 1 per second), `query.wikidata.org` (country fact card, one SPARQL query per country and language, cached in memory), `tiles.openfreemap.org` (vector tiles, styles, glyphs), `server.arcgisonline.com` (imagery and labels), `tiles.maps.eox.at` (fallback imagery), `s3.amazonaws.com/elevation-tiles-prod` (terrain). DuckDuckGo is opened only as a page. Not a service but a suggested data set: historical-basemaps (github.com/aourednik/historical-basemaps, GPL-3.0), loaded by the user as files, never bundled or fetched.

## Conventions

- Interface language (`05-i18n.js`, `06-strings-ro.js`, Library → Language, `stage.ui` = en/ro): write UI text in English; in Romanian a MutationObserver translates every text node and `title`/`aria-label`/`placeholder` that exactly matches a key in `STR_RO` (a trailing ` (S)`, `…` or `:` is kept). Text with values goes through `tx('Moved “{0}” to position {1}', a, b)`, counts through `txn(n, '1 scene', '{0} scenes')` (adds Romanian "de" from 20). Outside or user text (articles, results, names, notes, pin labels) goes under `translate="no"`; editable fields are skipped. Mixed markup in the shell uses `data-i18n` (whole innerHTML is the key). Every new English string needs a Romanian line in `06-strings-ro.js`; the ro test fails on any UI text with a translation still showing in English. Switching reloads the page (`liveNow()` saves the stage first).
- Appearance: `Theme` (`00-core.js`, Library → Appearance, `stage.theme` = auto/light/dark) sets `html[data-paper]`. Paper surfaces (wiki, search, note) use the `--p-*` tokens in the shell; canvases read `Theme.dark()` and get repainted in `Theme.apply()` (only the pitch so far). The chrome stays dark always.

- One look everywhere: dark stage `#050506`, graphite glass (`.glass`), accent `#0a84ff`, Inter/SF type. Icons are stroke paths in `IP` (`00-core.js`, 24-unit grid), used through `icon(name)`.
- Colours for drawing are in `COLORS`/`COLOR_NAMES`. `App.color` is shared by the map tools, the board and the ink layer.
- Every control needs a `title`. Shortcuts go in `onKey` (global) or a view's `key(e)`, and must not clash with the global keys `S D L C F B G O 1–5 / ? ← →` and `⇧P ⇧N ⇧O` (checked before views, because the board uses plain P and N). In the Library scene grid, arrows and Alt+arrows are handled on `#lib` and stopped there. List new ones in the help dialog (`#help` in the shell) and in README.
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

The ordered plan with details is `notes/roadmap.md`; ready-to-paste session prompts are in `notes/prompts.md`. The list below is the long-term backlog.

1. **Presenter view** follow-ups (basic version done): thumbnails of current/next scene, notes editable from the presenter window, a target duration with a warning colour.
2. **Map storytelling:** animate a route being drawn; text labels on the map without a pin; distance measuring; arrows on routes.
3. **Historical borders:** load GeoJSON/KML/TopoJSON files (for example from the `historical-basemaps` project) as coloured layers with a year slider.
4. **Timeline board** with a real date scale and events placed automatically from a list; link an event to a scene.
5. **Whiteboard:** several pages per board, lasso multi-select, snapping, layer order (front/back), copy and paste of items, an export to PNG.
6. **Library** (thumbnails, drag/keyboard reorder, duplicate and the ⇧O overview are done): search inside scenes; thumbnails in the presenter view (see 1).
7. **Sync between website and Windows app:** a topics file in `Documents\Stage` read by the desktop app, or a GitHub Gist.
8. **Desktop updates:** load the hosted site when online with the bundled copy as fallback, or GitHub Releases + electron-updater; code signing to remove the SmartScreen prompt.
9. **Wikipedia:** a section list (table of contents), highlighting a sentence while talking, "add picture to board".
10. **Phone:** swipe between panels, bigger touch targets in panel toolbars.
