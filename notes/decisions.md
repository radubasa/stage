# Settled decisions

Don't re-open these unless the owner asks. One line each: date - decision - why.

- 2026-11 - No frameworks, no bundler; `src/js/*.js` concatenated in file-name order into one IIFE - small, readable, no toolchain to break.
- 2026-11 - MapLibre pinned to 5.24.x, pdf.js to 3.11.174 - newer majors are ES-module only and need a loader change.
- 2026-11 - `docs/` is build output (wiped on every build) and is what GitHub Pages serves - so session notes live in `notes/`, not `docs/`.
- 2026-11 - Desktop app is Electron with a `stage://app/` protocol serving a copy of `docs/` - same files as the website, webviews for sites that refuse frames.
- 2026-11 - Website, installed web app and Windows app keep separate data; no sync yet (backlog 7).
- 2026-11 - Scene thumbnails live in IndexedDB (`thumb-<scene id>`), not in `localStorage` - localStorage is small and synchronous.
- 2026-11 - Presenter view is the same `index.html` opened with `#presenter`, talking over `BroadcastChannel('stage-presenter')` - no second app to maintain.
- 2026-11 - Presenter edits (notes, target duration) are sent to the stage window, which alone writes `stage.topics`; the presenter only reads FileDB (thumbnails). Target duration is per topic (`t.dur`, minutes).
- 2026-11 - No `alert/confirm/prompt`; destructive actions ask inline or can be undone - the Claude preview blocks dialogs, and it feels calmer.
- 2026-11-28 - Working format: one sub-step per session, `/handoff`, owner runs `/clear`, next session continues per `notes/status/handoff.md`.
- 2026-11-28 - `npm` scripts run Python through `tools/py.js` - on Windows `python3` is often only the Store alias.
- 2026-11-29 - Windows rebuilds that only change the build hash (CRLF checkout) are not committed - `docs/app.js` is identical; avoids churn.
- 2026-11-29 - Route animation uses per-frame setData of cut lines, not line-gradient - keeps per-route colour and dashes, no lineMetrics.
- 2026-11-29 - Map free text is DOM markers (`st.texts`), not a symbol layer - same look as pin labels, easy contentEditable editing and dragging.
- 2026-11-29 - Route arrowheads are per-colour images made on `styleimagemissing` - crisp in any colour (no SDF blur) and re-made automatically after style changes.
- Measure tool: "Keep" stores a normal route plus a free map text with the distance (no new route field), so the label can be edited, moved or deleted like any text. The unit (km / nmi) is remembered for the session only, not saved in scenes. (2026-11-30)
- 2026-11-30 - Pin kinds are optional fields on the pin (`kind`, `size`, `minZoom`); no kind = the old dot, so old scenes look the same. Edited from a pin menu (right-click / long-press), no new keys. Kind icons are white strokes from `IP` in a coloured disc.
- 2026-12-01 - Country fact card: Wikidata SPARQL by ISO numeric code (P299), truthy values only (preferred rank), dissolved states filtered out; opens only on a plain click with no tool and zoom <= 7, so presenting clicks at street level stay quiet. No new shortcut.
- 2026-12-01 - Appearance is one global, per-device setting (Library > Appearance: Automatic / Light / Dark, `stage.theme`), not per scene. It covers Wikipedia, search, the Note panel (which gets a light look) and the football pitch; chrome, maps, boards and files keep their own look.
- 2026-12-01 - Romanian = full UI translation (menus, titles, help, toasts) with a Language choice in the Library; done as its own step.
- 2026-12-01 - Esri imagery uses `?blankTile=false` so missing high-zoom tiles 404 and MapLibre overzooms the parent, instead of showing Esri's grey "Map data not yet available" tile.
- 2026-12-01 - UI translation works by exact-match English keys + a MutationObserver (not by wrapping every string); values via tx(); switching language reloads the page.
- 2026-12-01 - Map layers from files keep the file in FileDB and store only `{fileId, c, opacity, hidden}` in the scene (no GeoJSON copied into topics); a GeoJSON `.json` is a layer file, not a topics import.
- 2026-12-01 - Historical borders: historical-basemaps (GPL-3.0) is only suggested in README; Stage never bundles or fetches it, users load the year files themselves. Year files (name ends in a year) form one series per map: the latest at or before `st.year` shows.
- 2026-12-01 - "Follow route" is an action from the route menu (right-click / long-press a route), not saved in the scene: per-frame `jumpTo` along the densified line (approach via `flyCam`), bearing smoothed towards a look-ahead point, zoom showing about a quarter of the route, 8-24 s. Esc, any map touch, a scene change or orbit stops it; reduced motion frames the whole route instead.
- 2026-12-01 - Per-scene flight style is `scene.fly` (`slow` / `cut`; normal is stored as no value), chosen from a Flight button on the Library scene card. It only affects map panels already on stage (a new map starts at its view); cut uses `jumpTo`; route drawing still plays after it.
- 2026-12-01 - Handout export uses the browser's own print (`window.print()`, also in Electron) with a print stylesheet: `body.printing` hides everything but `#handout`, one `.ho-p` page per scene (header topic + "Scene i of n", thumbnail from `Thumbs`, name, notes). No PDF library; missing thumbnails print a light placeholder (we don't visit scenes to make them).
