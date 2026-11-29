# Stage roadmap

The plan after 2026-11-29: what was done last, what to do next, and the feature ideas in priority order. Each item is one Claude Code session (one sub-step, then `/handoff`). The prompts to start each session are in `notes/prompts.md`.

Keep `CLAUDE.md` rules in mind for every item: edit `src/`, `npm run build`, `npm test` (quiet runner), look at `tests/out/`, commit source and `docs/` together, check TV and phone, no new keys or paid services.

---

## Done: map pins drifted when zooming (2026-11-29)

**Symptom.** In the Red Sea topic, pins (Suez, Ismailia, Djibouti, Yemen) slid away from their places when zooming in and out, up to ~100 px when zoomed out.

**Cause.** A scene that changes map style *and* layout while the camera flies. Loading a new style makes MapLibre 5 swap its camera object (`projectiontransition`). The `flyTo` already running kept copying the camera it started with back into the map every frame, old panel width included (1005 px in a 785 px panel). Pins (DOM markers) and the drawn map were then computed for different sizes.

**Fix** (`src/js/20-map.js`): `flyCam(o)` starts flights and remembers them; on `projectiontransition` a running flight is restarted on the new camera; `fixSize()` on `moveend` resizes the map if its camera size still differs from the panel (also covers `fitBounds` flights, which are not restarted).

**Tests** (`tests/test_web.py`): "map camera size matches its panel after a style + layout change" and "pins stay on their places when zooming out". 69 checks pass.

**Where it is.** Branch `fix/map-pin-drift`, delivered as a patch, not pushed yet. The gotcha is recorded in `CLAUDE.md` (Map, Gotchas).

---

## Next steps, in order

### 1. Merge the fix and do the first live run (owner + one short session)
Apply the patch, push, then run through every sample topic with real services on the Windows laptop and the TV:
- [ ] Red Sea topic: step through all scenes, zoom in and out on Suez and Bab-el-Mandeb; pins stay put.
- [ ] Satellite imagery loads (Esri); if it fails, the EOX fallback appears.
- [ ] Wikipedia articles load, "show on map" works, language switch works.
- [ ] Windows app: DuckDuckGo inside a panel, presenter view opens on the laptop screen while the stage is on the TV.
- [ ] Phone: open the website, step through a topic, the dock and toolbars are usable.
- [ ] Note anything slow, ugly or broken in `notes/status/live-run.md` for the next session.

### 2. Map storytelling A: a route draws itself when a scene opens
The most visible upgrade for talks like "Two sea roads". A route marked *animate* draws from start to end over ~2-4 s after the camera arrives.
- State: `routes[i].anim: true` (old scenes have none → drawn at once as today).
- UI: a toggle in the route's menu or the route tool ("Draw on entry").
- Technique: simplest is a per-frame `setData` on `ov-routes` with the densified coordinates sliced to the current progress (`requestAnimationFrame`). Check MapLibre 5.24 docs before trying `line-gradient` + `lineMetrics`, since `line-gradient` may not mix with the per-feature colour.
- Start after the flight ends (`moveend` of the scene flight) and after `stage-settled`; skip the animation with `reduceMotion()`; thumbnails must show the full route.
- Sample: turn it on for the Suez and Cape routes in the Red Sea topic.
- Tests: route coordinates grow over time and end complete; reduced motion shows it complete at once.

### 3. Map storytelling B: text labels without a pin, and arrows on routes
- Free text labels: `st.texts = [{ll, t, c, size}]` (don't reuse `st.labels`, it is the style's label switch). A "Text" map tool: click to place, type, Enter. Drawn as a GL symbol layer or DOM marker in the same style as pin labels; draggable; undo through `snap()`.
- Arrows: optional `routes[i].arrow: true`; a symbol layer with `symbol-placement: line` and an arrow image added with `addImage` on every `style.load` (overlays are re-added there).
- Tests: add a text label, it survives save/restore of a scene; arrow layer exists when a route has `arrow`.

### 4. Map storytelling C: distance measuring
- A "Measure" map tool: click points, see the great-circle distance live (km, with nautical miles as a toggle, useful for shipping talks). Reuse `densify()` for the line.
- Shows as a glass chip near the last point; Esc clears; optional "keep" turns it into a route with a distance label.
- Tests: two known points (for example Port Said to Suez) give the expected distance within 1 %.

### 5. Pin styles
- `pins[i].kind`: dot (today), port, chokepoint, city, battle, star; drawn as small stroke icons from `IP` in the pin.
- `pins[i].size`: normal / large; `pins[i].minZoom`: hide when zoomed out further (keeps world views clean).
- Edit from a small pin menu (right-click or long-press), not new global keys.
- Tests: kind and minZoom serialize; a pin with `minZoom: 6` is hidden at zoom 3.

### 6. Presenter view follow-ups (backlog 1)
- Thumbnails of the current and next scene in the presenter window (reuse `Thumbs`, send blobs or object URLs over the channel or read FileDB in the presenter window: same origin).
- Target duration per topic with the timer turning amber near it and red past it.
- Notes editable from the presenter window (write back through the channel; main window saves).

### 7. Country fact card (Wikidata)
- Click a country (no tool active) → a glass card: flag, capital, population, area, GDP, head of state, with "open in Wikipedia".
- Source: Wikidata (`query.wikidata.org` SPARQL or `wbgetentities`), key-free, CORS-friendly. Add the README line and "Outside services used" in `CLAUDE.md`. Cache answers in memory; mock it in `tests/mocks.py`.

### 8. Historical borders with a year slider (backlog 3)
- Step 1: load a GeoJSON/TopoJSON/KML file from the File library as a coloured map layer (`st.layers = [{fileId, c, opacity}]`).
- Step 2: a year slider for data sets with dates (for example the `historical-basemaps` project: check its licence first and record it in README).

### 9. Camera follows a route
- "Follow" on a route: the camera travels along it (a ship going through Suez), using `easeTo` steps or `freeCamera`-free interpolation of `center`/`bearing` along the densified line. Respect `reduceMotion()`.

### 10. Per-scene flight style
- `scene.fly`: `slow` / `normal` / `cut` (jump). Set in the Library scene menu. Default `normal` (today).

### 11. Handout export
- Export a topic as a PDF for family and friends: one page per scene with its thumbnail, name and notes. Use the browser's print to PDF with a print stylesheet (no new library).

### Later (from the CLAUDE.md backlog)
Timeline board (4), whiteboard pages / lasso / PNG export (5), search inside scenes (6), sync between website and Windows app (7), desktop updates and code signing (8), Wikipedia table of contents and "add picture to board" (9), phone swipe between panels (10).
