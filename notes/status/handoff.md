# Handoff - 2026-12-01

## Done this session
- 02dd58d Country fact card (roadmap 7, prompt 7)
  - New `src/js/22-facts.js`: `Facts.get(code, name)` = one Wikidata SPARQL query per country + language (ISO numeric P299; `X-` places by English article; dissolved states filtered), promise cached in memory; `fmtBig`, `fmtArea`.
  - Map: plain click on a country (no tool, zoom <= 7) opens a glass card after 280 ms (double-click cancels): flag, capital, population, area, GDP, head of state, "Open in Wikipedia" (`App.openWiki`). Closes on Esc, click elsewhere, tool change, `apply()`, destroy. Country outlined while open. Placed beside the click, or centred and slid inside narrow panels.
  - Mocks: `query.wikidata.org/sparql` (Romania for code 642, empty otherwise, calls logged in `WIKIDATA_CALLS`) and Commons `Special:FilePath` flags. 8 new checks; screenshots `map_fact.png`, `phone_fact.png`.
  - README feature row + credits, CLAUDE.md Map section + Outside services, decisions line, `Facts` in `window.Stage`.

## State
- Tests: 112 PASS, 0 failures (a run takes ~10 min).
- quiet.py crashes printing non-ASCII on a cp1252 console; run it with `PYTHONIOENCODING=utf-8` (or fix quiet.py to print with errors='replace').
- Cosmetic: on the phone the MapLibre attribution chip draws over the card's bottom-right corner (`.fact{z-index:3}` had no effect).
- Uncommitted: none (after this handoff commit).
- Pushed: yes (f75974c).

## Next sub-step
Prompt 8 in `notes/prompts.md` (roadmap 8, step 1): load a GeoJSON/TopoJSON/KML file from the File library as a coloured map layer (`st.layers`).

## After that
- Small: fix quiet.py encoding; lift the fact card above the attribution chip
- Maybe: the MapLibre stack-overflow flake (log the test step with the page error)
- Maybe: arrows / dash toggle on an existing route by clicking it

## Open questions for the owner
- Should `.gitattributes` force LF for `src/`, `build/` and `docs/`? (CRLF warnings on Windows.)
- Fact card uses Wikidata's live values; GDP assumed USD (almost always true there). OK?
