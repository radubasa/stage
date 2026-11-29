# Prompts for Claude Code

Copy one prompt into a fresh Claude Code session in the `stage` folder. One prompt = one session = one sub-step. At the end of each session Claude runs `/handoff`; you run `/clear` and paste the next prompt (or just say "continue per notes/status/handoff.md").

The details behind each prompt are in `notes/roadmap.md`. Every prompt assumes the rules in `CLAUDE.md` (build, quiet tests, screenshots, commit source + `docs/` together, ask before `git push`).

---

## 0. Merge the pin-drift fix

```
Apply the patch stage-pin-fix-and-roadmap.patch (I put it in the repo folder; it holds two commits) on a new branch fix/map-pin-drift with `git am`. Run `npm install` if needed, then `npm run build` and the quiet test runner, and check that "map camera size matches its panel" and "pins stay on their places when zooming out" pass. Look at tests/out/scene_0_1.png and scene_0_2.png. If all is green, merge into main and ask me before pushing. Then delete the patch file and /handoff.
```

## 1. First live run (after you have tried the app yourself)

```
Read notes/status/live-run.md (my notes from the first live run on Windows, the TV and my phone). Sort the problems into: broken, slow, ugly. Fix the broken ones first, one small commit each, with a test where it can be tested with mocks. List what is left in the handoff. Don't start new features in this session.
```

## 2. Route draws itself when a scene opens

```
Read CLAUDE.md, then item 2 in notes/roadmap.md (Map storytelling A). Add an optional `anim` flag on map routes: when a scene opens, an animated route draws from start to end over about 3 seconds, starting after the camera flight ends and the layout has settled. Old scenes without the flag stay as they are. Add a "Draw on entry" toggle for routes in the map UI, respect reduceMotion(), and make sure scene thumbnails show the full route. Turn it on for the Suez and Cape routes in the Red Sea sample topic. Check the MapLibre 5.24 docs before choosing between per-frame setData and line-gradient. Add tests, build, run the quiet tests, look at the screenshots, commit, /handoff.
```

## 3. Text labels on the map and arrows on routes

```
Read CLAUDE.md, then item 3 in notes/roadmap.md (Map storytelling B). Add a "Text" map tool for free labels without a pin, stored in `st.texts` (not `st.labels`, which is already the style's label switch): click to place, type, Enter to finish, drag to move, undo through snap(). Then add an optional arrow on routes (`routes[i].arrow`) drawn with a line-placed symbol layer; remember overlays are re-added on every style.load. Keep the look of the existing pin labels. Add tests, build, run the quiet tests, check the TV and phone screenshots, commit, /handoff.
```

## 4. Distance measuring

```
Read CLAUDE.md, then item 4 in notes/roadmap.md (Map storytelling C). Add a "Measure" map tool: click points to see the great-circle distance live in a glass chip near the last point, in km with a nautical-mile toggle; Esc clears; "Keep" turns the measurement into a route with its distance shown. Reuse densify() for the line. Add a test that Port Said to Suez measures within 1 % of the real distance. Build, run the quiet tests, look at the screenshots, commit, /handoff.
```

## 5. Pin styles

```
Read CLAUDE.md, then item 5 in notes/roadmap.md. Give map pins an optional kind (dot, port, chokepoint, city, battle, star) drawn with small stroke icons from IP, a size (normal or large) and a minZoom below which the pin hides. Edit them from a small pin menu (right-click, or long-press on touch), with no new global shortcuts. Old pins keep looking exactly as today. Use a few kinds in the Red Sea sample topic. Add tests, build, run the quiet tests, check the screenshots, commit, /handoff.
```

## 6. Presenter view follow-ups

```
Read CLAUDE.md (Speaker notes and presenter view, Scene thumbnails), then item 6 in notes/roadmap.md. In the presenter window, show the thumbnails of the current and next scene (reuse Thumbs/FileDB; same origin). Add a target duration per topic: the timer turns amber in the last 10 % and red when over. If there is time left in this session, make the notes editable from the presenter window, saved through the BroadcastChannel by the main window; otherwise leave that for the next session in the handoff. Add tests, build, run the quiet tests, commit, /handoff.
```

## 7. Country fact card

```
Read CLAUDE.md, then item 7 in notes/roadmap.md. When no map tool is active, clicking a country opens a small glass card with flag, capital, population, area, GDP and head of state from Wikidata (key-free, CORS-friendly), plus "Open in Wikipedia". Cache answers in memory, keep requests light, close the card with Esc or a click elsewhere. Add Wikidata to README credits and to "Outside services used" in CLAUDE.md, and mock it in tests/mocks.py. Add tests, build, run the quiet tests, check TV and phone screenshots, commit, /handoff.
```

## 8. Historical borders, step 1: your own map layers

```
Read CLAUDE.md, then item 8 in notes/roadmap.md. Step 1 only: let a map panel show a GeoJSON, TopoJSON or KML file from the File library as a coloured layer (`st.layers = [{fileId, c, opacity}]`), with a small layer list in the map toolbar to show, hide and recolour layers. Layers must survive style changes (re-add on style.load) and scene save/restore. Add tests with a small sample file, build, run the quiet tests, commit, /handoff. In the handoff, note what step 2 (year slider) needs, including the licence of the historical-basemaps data.
```

## 9. Historical borders, step 2: year slider

```
Continue per notes/status/handoff.md: item 8 step 2 in notes/roadmap.md. Add a year slider to map layers whose features carry dates, showing only the features valid for the chosen year, and save the year in the scene. Record the data source and licence in README and CLAUDE.md before using any outside data. Add tests, build, run the quiet tests, commit, /handoff.
```

## 10. Camera follows a route

```
Read CLAUDE.md, then item 9 in notes/roadmap.md. Add "Follow" on a map route: the camera travels along the route from start to end, turning with it, at a calm speed, and can be stopped with Esc or any map interaction. Respect reduceMotion() and the flight gotchas in CLAUDE.md (start camera moves through flyCam or keep the projectiontransition fix working). Add tests, build, run the quiet tests, commit, /handoff.
```

## 11. Per-scene flight style

```
Read CLAUDE.md, then item 10 in notes/roadmap.md. Add an optional `fly` setting per scene (slow, normal, cut), set from the scene's menu in the Library; default stays normal. Map panels use it when the scene opens. Add tests, build, run the quiet tests, commit, /handoff.
```

## 12. Handout export

```
Read CLAUDE.md, then item 11 in notes/roadmap.md. Add "Export handout" for a topic in the Library: a print view with one page per scene (thumbnail, scene name, notes) and the browser's print-to-PDF, with no new library. Works in the website and the Windows app. Add tests for the print view, build, run the quiet tests, commit, /handoff.
```

---

## Any session: a general prompt

```
Continue per notes/status/handoff.md. If the handoff has no next step, pick the next unfinished item in notes/roadmap.md, tell me in one line which one, and do its first sub-step.
```
