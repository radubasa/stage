# Stage

A calm presenting app for explaining geography, geopolitics and history to family and friends. Put a globe, a Wikipedia article, a whiteboard, web search or your own PDFs side by side, save the arrangement as a **scene**, and step through scenes while you talk. The buttons fade away when you stop moving the mouse, so the screen shows only the content.

- **Website:** https://radubasa.github.io/stage/ (works in any modern browser, installs as an app, works on phones)
- **Windows app:** `Stage-Setup.exe`, built from this repo with `npm run pack:win`. It adds DuckDuckGo and any website inside panels.

![Stage icon](assets/icons/icon-192.png)

---

## What it does

| Panel | What you get |
|---|---|
| **Map** | 3D globe or flat map. Styles: Atlas, Night, Satellite, Streets. 3D terrain, slow spin. Colour countries, drop labelled pins (right-click or long-press one for its kind: dot, port, choke point, city, battle or star, a large size, and a zoom below which it hides), draw routes (they curve along the globe, can carry arrows, and with **Draw on entry** draw themselves when the scene opens; right-click or long-press a route for **Follow route**, where the camera travels along it and turns with it, Esc or any touch stops it, plus dashed, arrows and delete) and areas, write free text on the map (drag to move), and measure great-circle distances in km or nautical miles (**Keep** turns a measurement into a route with its distance). Search any place and it flies there and outlines it. Click a country (no tool chosen) for a fact card from Wikidata: flag, capital, population, area, GDP, head of state, and **Open in Wikipedia**. **Map layers** (toolbar): show your own GeoJSON, TopoJSON or KML files (borders, routes, places) as coloured layers; show, hide, recolour, change opacity; drop a file on a map to add it. Layers are saved with the scene. **Year slider**: when a layer has dates, a year appears at the top of the map with a slider and previous/next buttons (`[` `]`). Files named by year (`world_1880.geojson`, `world_bc300.geojson`) form a series and the latest one at or before the year is shown; features with start/end properties (`start`/`end`, `from`/`to`, `start_year`/`end_year`, `inhabitedSince`/`inhabitedUntil`, …) show only while they exist. The year is saved with the scene. Ready-made historical borders: [historical-basemaps](https://github.com/aourednik/historical-basemaps) (one GeoJSON per year, GPL-3.0; download the years you need and add them as layers, Stage does not bundle or fetch them). |
| **Wikipedia** | Clean reading view with big type, language switch, back button and "show on map". |
| **Web search** | In the Windows app: real DuckDuckGo inside the panel, with back and forward. On the website: Wikipedia articles, Wikimedia Commons pictures and places, plus a button for the full DuckDuckGo results. |
| **Whiteboard** | Pen, highlighter, lines, straight and curved arrows, rectangles, circles (filled or dashed, three thicknesses), text, sticky notes and pictures. Select, move, resize, delete, undo. Backgrounds: white, dotted, grid, lined, chalkboard, dark, **world map**, **timeline**, **football pitch** (with draggable players in six formations). |
| **Note** | A few lines in large type that sizes itself to fill the panel (`# title`, `- bullet`, `**bold**`, `==highlight==`). |
| **File** | PDFs shown page by page like slides, plus pictures, video and audio. Kept in the browser's library. |
| **Web page** | Any link; YouTube and Vimeo play inside. The Windows app can show every site, including Google Earth. |

**Layouts:** full, halves, focus (two thirds plus one third), thirds, and big plus two. Drag the gaps between panels to resize them; press **F** to blow one panel up to full screen.

**Topics and scenes:** a topic is a list of scenes. A scene remembers the layout and everything in every panel, including the map's exact view. Press → or a presentation clicker to move to the next scene: the layout changes and the map flies to the next place. PDFs flip page by page first, then the clicker moves on to the next scene.

**Scenes in the Library:** scenes show as small pictures of the stage, with the current one outlined in blue. A picture is taken whenever you save or update a scene; older scenes get theirs the next time you show them. Drag a scene to reorder it (on a phone or tablet, touch and hold first), or select it and press **Alt** with the arrow keys. Each scene has Rename, Flight, Duplicate and Delete. **Flight** sets how maps travel to the scene when it opens: Slow (a long, gentle flight), Normal (the default) or Cut (straight to the view, no flight). **Shift O** opens the scene overview: every scene of the topic as a grid, so you can jump to any of them mid-talk with a click, or with the arrow keys and Enter. Pictures are kept in the browser next to your files (not in exports) and are removed with their scene or topic. Maps, whiteboards, PDFs and pictures appear as they are; Wikipedia, notes and web pages appear as a card with their title.

**Handout:** the printer button next to "Scenes in …" in the Library (or *Export handout* in the search box) prints the open topic with one page per scene: its picture, name and speaker notes. Choose *Save as PDF* (or *Microsoft Print to PDF* in the Windows app) in the print dialog to get a file to send to family and friends. Scenes that have no picture yet print a grey placeholder; show them once first.

**Light or dark:** Library → *Appearance* sets Wikipedia, search results, notes and the football pitch to Light, Dark or Automatic (follows Windows / the phone). It is a setting of the device, not of a scene. Maps, whiteboards and files keep their own look.

**Language:** Library → *Language* switches menus, buttons and messages between English and Romanian (Stage restarts to switch; the presenter window follows). Your topics, scene names, notes and Wikipedia articles stay as written; the Wikipedia language is a separate setting.

**Speaker notes and presenter view:** every scene can carry plain-text notes (**Shift N**, or the notes button in the bar). **Shift P** opens the presenter view in a second window for your laptop screen while the stage is on the TV: the current scene and its notes in large type with thumbnails of this scene and the next, *scene x of y*, an elapsed timer with pause and reset, and big Previous/Next buttons. Give a topic a target time (click *Target* next to the timer, in minutes): the timer turns amber in the last 10 % and red when over. Notes can be edited right there (**E** or the pencil); they are saved on the scene by the stage window. Arrow keys and a clicker work in either window. On the website it is a pop-up window (allow pop-ups for the site); the Windows app opens it on the other screen.

**Drawing over everything:** **D** draws over the whole screen, **L** is a laser pointer, **C** clears.

Sample topics included: *Red Sea shipping*, *The Black Sea*, *The European Union*, *The Silk Road*.

## Keyboard

| Keys | Action |
|---|---|
| `Ctrl K` or `/` | Search places, articles, topics; `Shift Enter` searches the web |
| `→` `←`, Page Down/Up | Next / previous scene |
| `1`–`5` | Layouts |
| `F` | Full-screen the selected panel |
| `D`, `L`, `C` | Draw, laser, clear |
| `S`, `Shift S` | Save view as a new scene, update the current scene |
| `B` | Library: topics, scenes, files, backup |
| `Shift O` | Scene overview: all scenes of the topic, jump with the arrows and Enter |
| `Alt` + arrows | In the Library, move the selected scene |
| `Shift N` | Speaker notes for the current scene |
| `Shift P` | Presenter view (second window): notes, next scene, timer |
| `G`, `O` | Globe or flat map, spin the globe |
| `[` `]` | Map layers with dates: previous / next date |
| `V P H A R X T N E` | Whiteboard: select, pen, highlighter, arrow, rectangle, circle, text, note, eraser |
| `Delete`, `Ctrl Z` | Delete the selected item, undo |
| `Esc` | Close menus, stop drawing, leave full screen |
| `?` | Shortcuts |

In the presenter window: `→` `←`, Page Down/Up, Space move the stage; `T` pauses the timer; `E` edits the notes (`Esc` ends); `+` `-` change the notes size.

## Installing

- **Laptop (Edge or Chrome):** open the website and click the install icon in the address bar, or use Library → *Install Stage as an app*. Stage then has its own window and a Start-menu entry, and keeps working offline for everything except maps, search and Wikipedia.
- **Phone:** open the website. On iPhone choose Share → *Add to Home Screen*; on Android use the browser menu → *Install app*.
- **Windows app:** run `Stage-Setup.exe`. It installs for your user only (no admin rights) into `%LOCALAPPDATA%\Programs\Stage`. The installer isn't code-signed, so Windows SmartScreen asks first: choose *More info → Run anyway*. Uninstall from Windows Settings → Apps.

## Your data

Topics and scenes are saved automatically in the browser (or the Windows app) you use; files you drop in are kept in that browser's library. The website, the installed website app and the Windows app each keep their **own** copy. To move topics between them, use Library → *Export topics* and *Import*. Exported files hold topics only, not the PDFs and pictures.

---

## Development

Everything is plain JavaScript with no framework and no bundler. The site is built into `docs/`, which GitHub Pages serves.

```
src/shell.html        page markup and all CSS
src/js/*.js           the app, concatenated in file-name order into one script
  00-core.js          helpers, icons, colours, storage, file library (IndexedDB), menus
  10-layout.js        app state, layouts, panel hosts, empty-panel chooser
  20-map.js           MapLibre map and globe, styles, overlays, map tools
  30-wiki.js          Wikipedia reader
  40-board.js         whiteboard, shapes, notes, pictures, backgrounds, football pitch
  50-file.js          PDFs (pdf.js), pictures, video
  60-note-web.js      note panel, web page panel
  65-search.js        web search panel, desktop/browser frame helper
  70-ui.js            topics and scenes, dock, search box, library, drawing layer, keyboard, drag and drop
  75-presenter.js     speaker notes editor, presenter view (second window, BroadcastChannel)
  80-samples.js       sample topics
  90-main.js          start-up, network check, service worker
tools/world.js        builds the world data (Natural Earth 1:50m, label points, graticule) into build/
tools/build.js        builds docs/: index.html, app.js, vendor libraries, manifest, service worker
tools/icons.py        draws the app icons into assets/icons/
desktop/              Windows app (Electron 45): main.js, preload.js
installer/            pack.mjs (packages desktop/ for Windows) and installer.nsi (NSIS installer)
tests/                test_web.py (headless browser checks, network mocked), desktop_smoke.sh
docs/                 the built website (commit it with every change)
```

```bash
npm install            # libraries used by the build
npm run build          # writes docs/
npm run serve          # http://localhost:8080
npm test               # needs: pip install playwright && playwright install chromium
npm run pack:win       # Windows app + installer (needs makensis; downloads Electron 45.3.3)
```

Deploying the website: commit the updated `docs/` and push to `main`. GitHub Pages serves `main` → `/docs`. The service worker keeps a cached copy, so people see a new version on their second visit.

See [CLAUDE.md](CLAUDE.md) for architecture notes, gotchas and the backlog.

## Credits and licences

Map rendering by [MapLibre GL JS](https://maplibre.org) (BSD-3-Clause). Country shapes from [Natural Earth](https://www.naturalearthdata.com) via [world-atlas](https://github.com/topojson/world-atlas) (public domain / ISC). Detailed map tiles from [OpenFreeMap](https://openfreemap.org), data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). Satellite imagery © Esri, Maxar, Earthstar Geographics, with [Sentinel-2 cloudless](https://s2maps.eu) by EOX (CC BY-NC-SA 4.0) as a fallback. Terrain from Mapzen / AWS Terrain Tiles. Suggested (not bundled, not fetched) historical borders: [historical-basemaps](https://github.com/aourednik/historical-basemaps) by A. Ourednik and contributors (GPL-3.0); users load the files themselves. Place search by [Photon](https://photon.komoot.io) and [Nominatim](https://nominatim.org). Country facts from [Wikidata](https://www.wikidata.org) (query service at query.wikidata.org; data CC0, flags from Wikimedia Commons under the licence shown on each file). Articles and pictures from Wikipedia and Wikimedia Commons (CC BY-SA and the licences shown on each file). PDF rendering by [pdf.js](https://mozilla.github.io/pdf.js/) (Apache-2.0). Typeface [Inter](https://rsms.me/inter/) (SIL OFL 1.1). Windows app built on [Electron](https://www.electronjs.org) (MIT).
