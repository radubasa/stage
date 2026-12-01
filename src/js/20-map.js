/* ---------- map / globe pane ---------- */
const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const ESRI_IMG = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?blankTile=false';
const ESRI_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
/* if Esri imagery is ever refused, switch to Sentinel-2 cloudless by EOX (also used in MapLibre's own globe example) */
const EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg';
let SAT_FALLBACK = false, SAT_OK = false;
const EMPTY_FC = { type: 'FeatureCollection', features: [] };
let _world = null;
function worldFC() {
  if (!_world) { try { _world = planarWorld(topojson.feature(WORLD_TOPO, WORLD_TOPO.objects.countries)); } catch (e) { _world = EMPTY_FC; } }
  return _world;
}
/* world-atlas is spherical (made for d3): rings cross the date line (Russia, Fiji) and Antarctica is a ring
   around the pole with its coast as a "hole". MapLibre is planar, so: unwrap longitudes to be continuous
   (geojson-vt wraps anything past ±180) and close rings that circle a pole along that pole. */
const POLAR = 89.9;
function unwrapLine(r) { let off = 0; return r.map((c, i) => { if (i) { const d = c[0] + off - (r[i - 1][0] + off); if (d > 180) off -= 360; else if (d < -180) off += 360; } return [c[0] + off, c[1]]; }); }
function planarRing(r) {
  const u = unwrapLine(r), a = u[0], b = u[u.length - 1];
  if (Math.abs(b[0] - a[0]) < 180) return u;                       // ordinary ring
  const pole = u.reduce((s, c) => s + c[1], 0) < 0 ? -90 : 90;       // circles a pole: close along it
  return [...u.slice(0, -1), [b[0], b[1]], [b[0], pole], [a[0], pole], a];
}
function planarWorld(fc) {
  fc.features.forEach(f => {
    const g = f.geometry; if (!g) return;
    const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flatMap(p =>
      p[0].every(c => Math.abs(c[1]) > POLAR) ? p.slice(1).map(h => [planarRing(h)])   // pole ring with the coast as a hole
        : [p.map(planarRing)]);
    f.geometry = polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys };
  });
  return fc;
}
/* ocean north of 84°N: past zoom 5.6 the background turns land-coloured and vector tiles stop at 85°N (no land up there) */
const ARCTIC = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-180, 84], [180, 84], [180, 90], [-180, 90], [-180, 84]]] } };
/* borders as a mesh of shared arcs: each border drawn once, no lines along the pole closures */
let _borders = null;
function bordersFC() {
  if (!_borders) {
    try {
      const lines = [];
      topojson.mesh(WORLD_TOPO, WORLD_TOPO.objects.countries).coordinates.forEach(l => {
        let cur = []; l.forEach(c => { if (Math.abs(c[1]) > POLAR) { if (cur.length > 1) lines.push(cur); cur = []; } else cur.push(c); });
        if (cur.length > 1) lines.push(cur);
      });
      _borders = { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines.map(unwrapLine) } };
    } catch (e) { _borders = EMPTY_FC; }
  }
  return _borders;
}
const MAP_STYLES = {
  atlas: { name: 'Atlas', ocean: '#a8cbe7', land: '#f5f1e8', border: '#aaa192', label: '#4a443b', halo: 'rgba(255,255,255,.88)', grat: 'rgba(255,255,255,.5)', road: '#ffffff' },
  night: { name: 'Night', ocean: '#0b1828', land: '#26303b', border: '#5a6878', label: '#dbe2ea', halo: 'rgba(0,0,0,.65)', grat: 'rgba(255,255,255,.07)', road: '#3c4857' },
  satellite: { name: 'Satellite' }, streets: { name: 'Streets' }
};
const SKY = { 'sky-color': '#000000', 'horizon-color': '#18315c', 'fog-color': '#0a0f1a', 'sky-horizon-blend': .6, 'horizon-fog-blend': .7, 'fog-ground-blend': .85, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] };
const KIND_ZOOM = { country: 3.8, state: 5.6, county: 7.5, city: 10, town: 11.5, village: 12.5, district: 12, locality: 12, street: 15, house: 17 };

function baseStyle(kind, labels, proj = 'globe') {
  const projection = { type: proj === 'globe' ? 'globe' : 'mercator' };
  if (kind === 'streets') return 'https://tiles.openfreemap.org/styles/liberty';
  if (kind === 'satellite' && SAT_FALLBACK) return {
    version: 8, glyphs: GLYPHS, projection, sky: SKY,
    sources: { sat: { type: 'raster', tiles: [EOX], tileSize: 256, maxzoom: 14, attribution: 'Sentinel-2 cloudless by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2020)' }, labels: { type: 'geojson', data: WORLD_LABELS } },
    layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#05070a' } }, { id: 'sat', type: 'raster', source: 'sat' },
      ...(labels ? [{ id: 'clabels', type: 'symbol', source: 'labels', layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 10, 6, 18], 'symbol-sort-key': ['-', 4, ['get', 'rank']] }, paint: { 'text-color': '#fff', 'text-halo-color': 'rgba(0,0,0,.7)', 'text-halo-width': 1.4 } }] : [])]
  };
  if (kind === 'satellite') return {
    version: 8, glyphs: GLYPHS, projection, sky: SKY,
    sources: { sat: { type: 'raster', tiles: [ESRI_IMG], tileSize: 256, maxzoom: 20, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' }, ref: { type: 'raster', tiles: [ESRI_REF], tileSize: 256, maxzoom: 19 } },
    layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#05070a' } }, { id: 'sat', type: 'raster', source: 'sat' }, ...(labels ? [{ id: 'ref', type: 'raster', source: 'ref' }] : [])]
  };
  const s = MAP_STYLES[kind] || MAP_STYLES.atlas, net = NET.ok !== false;
  /* Natural Earth draws the world; past zoom ~5 OpenStreetMap vector tiles fade in for real coastlines, roads and towns */
  const zin = ['interpolate', ['linear'], ['zoom'], 4.6, 0, 5.6, 1], zout = ['interpolate', ['linear'], ['zoom'], 4.6, 1, 5.6, 0];
  const nm = ['coalesce', ['get', 'name:' + (App.lang || 'en')], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
  const place = (id, cls, minzoom, size) => ({ id, type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom, filter: ['==', ['get', 'class'], cls], layout: { 'text-field': nm, 'text-font': [cls === 'city' ? 'Noto Sans Bold' : 'Noto Sans Regular'], 'text-size': size, 'text-max-width': 8, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] }, paint: { 'text-color': s.label, 'text-halo-color': s.halo, 'text-halo-width': 1.3 } });
  const detail = net ? [
    { id: 'omt-water', type: 'fill', source: 'omt', 'source-layer': 'water', minzoom: 4, paint: { 'fill-color': s.ocean, 'fill-opacity': zin } },
    { id: 'omt-river', type: 'line', source: 'omt', 'source-layer': 'waterway', minzoom: 6, paint: { 'line-color': s.ocean, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, .5, 12, 2.5] } },
    { id: 'omt-roads', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 6, filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary'], true, false], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': s.road, 'line-opacity': .9, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, .4, 10, 1.6, 14, 5] } },
    { id: 'omt-states', type: 'line', source: 'omt', 'source-layer': 'boundary', minzoom: 5, filter: ['==', ['get', 'admin_level'], 4], paint: { 'line-color': s.border, 'line-width': .8, 'line-dasharray': [2, 2], 'line-opacity': zin } },
    { id: 'omt-borders', type: 'line', source: 'omt', 'source-layer': 'boundary', minzoom: 4, filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': s.border, 'line-opacity': zin, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.2, 10, 2.2] } }
  ] : [];
  const places = net && labels ? [place('omt-village', 'village', 10, 12), place('omt-town', 'town', 7.5, ['interpolate', ['linear'], ['zoom'], 8, 11, 12, 14]), place('omt-city', 'city', 5, ['interpolate', ['linear'], ['zoom'], 5, 11, 10, 17])] : [];
  return {
    version: 8, glyphs: GLYPHS, projection, sky: SKY,
    sources: { 'ov-world': { type: 'geojson', data: worldFC(), promoteId: 'code', attribution: 'Natural Earth' }, grat: { type: 'geojson', data: GRATICULE }, 'ov-borders': { type: 'geojson', data: bordersFC() }, arctic: { type: 'geojson', data: ARCTIC }, labels: { type: 'geojson', data: WORLD_LABELS }, ...(net ? { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } } : {}) },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': net ? ['interpolate', ['linear'], ['zoom'], 4.6, s.ocean, 5.6, s.land] : s.ocean } },
      { id: 'arctic', type: 'fill', source: 'arctic', paint: { 'fill-color': s.ocean } },
      { id: 'grat', type: 'line', source: 'grat', paint: { 'line-color': s.grat, 'line-opacity': net ? zout : 1, 'line-width': ['case', ['==', ['get', 'eq'], 1], 1.2, .6] } },
      { id: 'land', type: 'fill', source: 'ov-world', paint: { 'fill-color': s.land, 'fill-opacity': net ? zout : 1 } },
      ...detail,
      { id: 'borders', type: 'line', source: 'ov-borders', paint: { 'line-color': s.border, 'line-opacity': net ? zout : 1, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, .45, 5, 1.2, 8, 2] } },
      ...places,
      ...(labels ? [{
        id: 'clabels', type: 'symbol', source: 'labels',
        layout: {
          'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-max-width': 7, 'text-padding': 3,
          'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['interpolate', ['linear'], ['get', 'rank'], 0, 7, 1.5, 9.5, 3, 13.5], 4, ['interpolate', ['linear'], ['get', 'rank'], 0, 10, 1.5, 13.5, 3, 19], 7, ['interpolate', ['linear'], ['get', 'rank'], 0, 14, 3, 24]],
          'symbol-sort-key': ['-', 4, ['get', 'rank']]
        },
        paint: { 'text-color': s.label, 'text-halo-color': s.halo, 'text-halo-width': 1.3, 'text-opacity': ['interpolate', ['linear'], ['zoom'], 6.5, 1, 7.5, 0] }
      }] : [])
    ]
  };
}

/* great-circle helpers so routes curve properly on the globe */
function gcSeg(a, b) {
  const R = Math.PI / 180, la1 = a[1] * R, lo1 = a[0] * R, la2 = b[1] * R, lo2 = b[0] * R;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2));
  if (d < 1e-6) return [a, b];
  const n = Math.max(1, Math.ceil(d / R / 1.2)), out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2), y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2), z = A * Math.sin(la1) + B * Math.sin(la2);
    out.push([Math.atan2(y, x) / R, Math.atan2(z, Math.sqrt(x * x + y * y)) / R]);
  }
  return out;
}
/* great-circle distance along points [lng, lat], in km (mean Earth radius); nautical miles = km / 1.852 */
let MUNIT = 'km';
function gcDist(pts) { const R = Math.PI / 180; let d = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; d += 2 * Math.asin(Math.sqrt(Math.sin((b[1] - a[1]) * R / 2) ** 2 + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.sin((b[0] - a[0]) * R / 2) ** 2)); } return d * 6371.0088; }
function fmtDist(km, unit = MUNIT) { const v = unit === 'nmi' ? km / 1.852 : km; return v.toLocaleString(I18n.lang, { maximumFractionDigits: v < 10 ? 1 : 0 }) + (unit === 'nmi' ? ' nmi' : ' km'); }
/* rough length of a densified line (degrees, longitude scaled by latitude), and its first fraction f */
function lineLen(co) { let d = 0; for (let i = 1; i < co.length; i++) d += Math.hypot((co[i][0] - co[i - 1][0]) * Math.cos(co[i][1] * Math.PI / 180), co[i][1] - co[i - 1][1]); return d; }
function cutLine(co, total, f) {
  if (f >= 1) return co; if (f <= 0) return [];
  let left = total * f; const out = [co[0]];
  for (let i = 1; i < co.length; i++) {
    const a = co[i - 1], b = co[i], s = Math.hypot((b[0] - a[0]) * Math.cos(b[1] * Math.PI / 180), b[1] - a[1]);
    if (s >= left) { const k = s ? left / s : 0; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); return out; }
    out.push(b); left -= s;
  }
  return out;
}
function densify(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) { const s = gcSeg(pts[i], pts[i + 1]); out.push(...(i ? s.slice(1) : s)); }
  if (pts.length === 1) out.push(pts[0]);
  for (let i = 1; i < out.length; i++) { while (out[i][0] - out[i - 1][0] > 180) out[i][0] -= 360; while (out[i][0] - out[i - 1][0] < -180) out[i][0] += 360; }
  return out;
}

/* a line walked by distance: cumulative lengths (lineLen units), the point at distance d, and the compass bearing from a to b */
function lineWalk(co) { const cum = [0]; for (let i = 1; i < co.length; i++) cum.push(cum[i - 1] + Math.hypot((co[i][0] - co[i - 1][0]) * Math.cos(co[i][1] * Math.PI / 180), co[i][1] - co[i - 1][1])); return cum; }
function lineAt(co, cum, d) {
  d = clamp(d, 0, cum[cum.length - 1]); let i = 1; while (i < co.length - 1 && cum[i] < d) i++;
  const s = cum[i] - cum[i - 1], k = s ? (d - cum[i - 1]) / s : 0, a = co[i - 1], b = co[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
function gcBearing(a, b) {
  const R = Math.PI / 180, l = (b[0] - a[0]) * R, p1 = a[1] * R, p2 = b[1] * R;
  return Math.atan2(Math.sin(l) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(l)) / R;
}

/* per-scene flight style (scene.fly): how map panels travel when the scene opens; cut = jump */
const FLY = { slow: { speed: .3, curve: 1.6, maxDuration: 14000 }, normal: { speed: .7, curve: 1.42, maxDuration: 6500 } };

const PIN_KINDS = ['dot', 'port', 'chokepoint', 'city', 'battle', 'star'];
const PIN_NAMES = { dot: 'Dot', port: 'Port', chokepoint: 'Choke point', city: 'City', battle: 'Battle', star: 'Star' };

VIEWS.map = class {
  constructor(host, st, opts = {}) {
    this.type = 'map'; this.host = host; this.st = Object.assign(defaultState('map'), st);
    this.tool = null; this.dash = false; this.arrow = false; this.texts = []; this.anim = (this.st.routes || []).some(r => r.anim); this.drawP = null; this.draft = []; this.markers = []; this.hist = []; this.hoverId = null;
    this.el = el('<div class="map"></div>'); host.body.append(this.el);
    this.ready = new Promise(r => this._ready = r);
    if (opts.animate) this.playRoutes();
    this.buildToolbar();
    if (!window.maplibregl) { this.el.append(el('<div class="map-msg"><div><b>The map could not load</b>It needs an internet connection.</div></div>')); return; }
    const c = this.st.cam;
    try {
      this.map = new maplibregl.Map({ container: this.el, style: baseStyle(this.st.style, this.st.labels, this.st.proj), center: c.center, zoom: this.fitZoom(c), bearing: c.bearing || 0, pitch: c.pitch || 0, attributionControl: false, maxPitch: 85, fadeDuration: 200 });
    } catch (e) { console.error(e); this.el.append(el('<div class="map-msg"><div><b>The map could not start</b>This browser may have WebGL switched off.</div></div>')); return; }
    const m = this.map;
    m.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    /* Esri answers a missing deep-zoom tile with a 404 that has no CORS header, so the browser reports it as a network error (no status).
       Those are normal when zoomed in close, so fall back to Sentinel-2 only when Esri has never delivered a single tile. */
    let satErr = 0;
    m.on('data', e => { if (!SAT_OK && e.sourceId === 'sat' && e.tile && e.dataType === 'source' && this.st.style === 'satellite' && !SAT_FALLBACK) SAT_OK = true; });
    m.on('error', e => { if (e?.sourceId === 'sat' && e.error?.status !== 404 && !SAT_OK && !SAT_FALLBACK && NET.ok && navigator.onLine && this.st.style === 'satellite' && ++satErr > 6) { SAT_FALLBACK = true; this.swapStyle(); } });
    m.on('style.load', () => {
      /* sharper imagery in 3D: when tilted, MapLibre loads fewer, coarser tiles (at most 3x the flat count); allow more for the satellite */
      for (const id of ['sat', 'ref']) if (m.getSource(id)) try { m.setSourceTileLodParams(7, 6, id); } catch (e) { }
      this.onStyle();
    });
    m.on('moveend', () => { this.fly = null; this.fixSize(); if (!this.orbiting && !this.trip) this.host.changed(); });
    /* MapLibre 5 swaps in a new camera object when a style loads (projection set-up). A flight that is already running keeps copying
       the camera it started with back into the map every frame, old panel size included, so pins and labels drift away from the map
       when a scene changes style and layout together. Restart the flight on the new camera; fixSize() catches anything left over. */
    m.on('projectiontransition', () => { const f = this.fly; if (f && m.isMoving()) { m.stop(); this.flyCam(f); } });
    /* arrowheads on routes: one small image per route colour, made when a layer first asks for it (also after every style change) */
    m.on('styleimagemissing', e => { if (e.id.startsWith('ov-arr-') && !m.hasImage(e.id)) m.addImage(e.id, arrowImg(e.id.slice(7)), { pixelRatio: 2 }); });
    m.on('zoom', () => this.pinVis());
    m.on('click', e => this.onClick(e));
    m.on('mousemove', e => this.onMove(e));
    m.on('dblclick', e => { clearTimeout(this.factT); if (this.tool === 'route' || this.tool === 'poly') { e.preventDefault(); this.finishRoute(); } });
    ['mousedown', 'touchstart', 'wheel'].forEach(ev => m.on(ev, () => { if (this.orbiting) this.toggleOrbit(false); this.stopFollow(); }));
    /* route menu: right-click a route (not after a right-drag rotate), or hold a finger on it */
    let rdown = null, hold = null;
    m.on('mousedown', e => { if (e.originalEvent.button === 2) rdown = e.point; });
    m.on('contextmenu', e => { if (rdown && Math.hypot(e.point.x - rdown.x, e.point.y - rdown.y) > 5) return; if (this.routeAt(e)) e.originalEvent.preventDefault(); });
    m.on('touchstart', e => { clearTimeout(hold); if (e.originalEvent.touches.length !== 1) return; const at = e.point; rdown = at; hold = setTimeout(() => this.routeAt({ point: at }), 450); });
    m.on('touchmove', e => { if (rdown && Math.hypot(e.point.x - rdown.x, e.point.y - rdown.y) > 8) clearTimeout(hold); });
    ['touchend', 'touchcancel'].forEach(t => m.on(t, () => clearTimeout(hold)));
    let last = 0;
    this.ro = new ResizeObserver(() => {
      if (settling()) return; cancelAnimationFrame(this.rz); clearTimeout(this.rzt);
      const go = () => { last = performance.now(); m.resize(); };
      if (performance.now() - last > 90) this.rz = requestAnimationFrame(go); else this.rzt = setTimeout(go, 90);
    });
    this.ro.observe(this.el);
    this.onSettled = () => m.resize(); addEventListener('stage-settled', this.onSettled);
  }
  /* framing travels between screens: zoom is scaled by how big this pane is compared with when the view was saved */
  flyCam(o) { this.fly = o; this.map.flyTo(o); }
  fixSize() {
    const m = this.map, tr = m?.transform, c = m?.getContainer(); if (!tr || !c || settling()) return;
    if (Math.abs(tr.width - c.clientWidth) > 1 || Math.abs(tr.height - c.clientHeight) > 1) m.resize();
  }
  size() { const r = this.host.rect; return r ? Math.min(r[0], r[1]) : Math.min(this.el.clientWidth, this.el.clientHeight); }
  fitZoom(c) { const cur = this.size(); return c.h && cur > 40 ? c.zoom + Math.log2(cur / c.h) : c.zoom; }
  /* ----- style & layers ----- */
  onStyle() {
    const m = this.map; this.styleReady = true;
    try { m.setProjection({ type: this.st.proj === 'globe' ? 'globe' : 'mercator' }); } catch (e) { }
    try { m.setSky(SKY); } catch (e) { }
    this.addOverlays(); this.syncTerrain();
    this._ready(); this.renderPins(); this.renderTexts();
  }
  addOverlays() {
    const m = this.map, add = (id, src) => { if (!m.getSource(id)) m.addSource(id, src); };
    add('ov-world', { type: 'geojson', data: worldFC(), promoteId: 'code' });
    add('ov-area', { type: 'geojson', data: this.areaFC() });
    add('ov-routes', { type: 'geojson', data: this.routesFC() });
    add('ov-areas', { type: 'geojson', data: this.areasFC() });
    add('ov-draft', { type: 'geojson', data: EMPTY_FC });
    const painted = ['to-boolean', ['coalesce', ['feature-state', 'c'], '']];
    const photo = this.st.style === 'satellite' || this.st.style === 'streets';
    const L = (o) => { if (!m.getLayer(o.id)) m.addLayer(o); };
    L({ id: 'ov-paint', type: 'fill', source: 'ov-world', paint: { 'fill-color': ['coalesce', ['feature-state', 'c'], '#000000'], 'fill-opacity': ['case', painted, photo ? .42 : .66, 0] } });
    L({ id: 'ov-paint-line', type: 'line', source: 'ov-world', paint: { 'line-color': ['coalesce', ['feature-state', 'c'], '#000000'], 'line-width': 1.6, 'line-opacity': ['case', painted, .95, 0] } });
    L({ id: 'ov-hover', type: 'line', source: 'ov-world', paint: { 'line-color': '#ffffff', 'line-width': 2.4, 'line-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 1, 0] } });
    L({ id: 'ov-area-glow', type: 'line', source: 'ov-area', paint: { 'line-color': '#ffd60a', 'line-width': 10, 'line-blur': 8, 'line-opacity': .5 } });
    L({ id: 'ov-area-fill', type: 'fill', source: 'ov-area', paint: { 'fill-color': '#ffd60a', 'fill-opacity': .13 } });
    L({ id: 'ov-area-line', type: 'line', source: 'ov-area', paint: { 'line-color': '#ffd60a', 'line-width': 2.4 } });
    L({ id: 'ov-areas-fill', type: 'fill', source: 'ov-areas', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .3 } });
    L({ id: 'ov-areas-line', type: 'line', source: 'ov-areas', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 2.4 } });
    L({ id: 'ov-route-glow', type: 'line', source: 'ov-routes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 10, 'line-blur': 7, 'line-opacity': .38 } });
    L({ id: 'ov-route', type: 'line', source: 'ov-routes', filter: ['!=', ['get', 'dash'], true], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 3.6 } });
    L({ id: 'ov-route-dash', type: 'line', source: 'ov-routes', filter: ['==', ['get', 'dash'], true], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 3.6, 'line-dasharray': [2.2, 1.6] } });
    L({ id: 'ov-route-arrow', type: 'symbol', source: 'ov-routes', filter: ['==', ['get', 'arrow'], true], layout: { 'symbol-placement': 'line', 'symbol-spacing': 170, 'icon-image': ['concat', 'ov-arr-', ['get', 'c']], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map' } });
    L({ id: 'ov-draft-case', type: 'line', source: 'ov-draft', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#000000', 'line-width': 5, 'line-opacity': .35 } });
    L({ id: 'ov-draft', type: 'line', source: 'ov-draft', paint: { 'line-color': '#ffffff', 'line-width': 2.2, 'line-dasharray': [1.2, 1.2] } });
    this.applyPaint(); this.syncLayers();
  }
  areaFC() { return this.st.area?.geojson ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: this.st.area.geojson }] } : EMPTY_FC; }
  areasFC() { return { type: 'FeatureCollection', features: (this.st.areas || []).map(a => { const r = densify([...a.pts, a.pts[0]]); return { type: 'Feature', properties: { c: a.c || '#ff453a' }, geometry: { type: 'Polygon', coordinates: [r] } }; }) }; }
  routesFC() {
    const D = this.drawP != null && this.drawRun;
    return { type: 'FeatureCollection', features: (this.st.routes || []).map((r, i) => {
      let co = (D && D.co[i]) || densify(r.pts);
      if (D && r.anim) { const k = D.plan.find(q => q.i === i); if (k) co = cutLine(co, D.len[i], clamp((this.drawP - k.t0) / k.dt, 0, 1)); }
      return co.length > 1 ? { type: 'Feature', id: i, properties: { c: r.c || '#0a84ff', dash: !!r.dash, arrow: !!r.arrow }, geometry: { type: 'LineString', coordinates: co } } : null;
    }).filter(Boolean) };
  }
  /* routes marked `anim` draw themselves from start to end, one after another, once a scene opens:
     after the camera has landed and the layout has settled. Per-frame setData on the sliced line (line-gradient can't take the
     per-route colour and needs lineMetrics, so it is not used). Reduced motion, or any edit, shows them complete. */
  playRoutes() {
    this.stopRoutes();
    const rs = this.st.routes || []; if (!rs.some(r => r.anim) || reduceMotion()) return;
    const co = rs.map(r => densify(r.pts)), len = co.map(lineLen), max = Math.max(...rs.map((r, i) => r.anim ? len[i] : 0)) || 1;
    let t = 0; const plan = [];
    rs.forEach((r, i) => { if (r.anim) { const dt = 1300 + 1700 * len[i] / max; plan.push({ i, t0: t, dt }); t += dt + 250; } });
    const run = this.drawRun = { co, len, plan, total: t - 250 }; this.drawP = 0; this.updateSources();
    this.routesDone = new Promise(r => run.done = r);
    (async () => {
      await this.ready;
      for (let i = 0; i < 150 && this.drawRun === run && (settling() || !this.styleReady || this.map?.isMoving()); i++) await sleep(80);
      if (this.drawRun !== run) return;
      await sleep(200); let t0 = null;
      const step = now => {
        if (this.drawRun !== run) return; t0 ??= now;
        this.drawP = now - t0; if (this.drawP >= run.total) return this.stopRoutes();
        this.map?.getSource('ov-routes')?.setData(this.routesFC()); this.drawRaf = requestAnimationFrame(step);
      };
      this.drawRaf = requestAnimationFrame(step);
    })();
  }
  stopRoutes() {
    const run = this.drawRun; if (!run) return;
    cancelAnimationFrame(this.drawRaf); this.drawRun = null; this.drawP = null; this.updateSources(); run.done?.();
  }
  /* ----- route menu and "Follow": the camera travels along a route, turning with it ----- */
  routeAt(e) {
    const m = this.map; if (!m || !this.styleReady || this.tool) return false; const p = e.point;
    const ls = ['ov-route', 'ov-route-dash', 'ov-route-glow'].filter(l => m.getLayer(l));
    const f = m.queryRenderedFeatures([[p.x - 7, p.y - 7], [p.x + 7, p.y + 7]], { layers: ls }).find(f => f.id != null && this.st.routes?.[f.id]);
    if (!f) return false;
    const r = this.el.getBoundingClientRect(), x = r.left + p.x, y = r.top + p.y;
    this.routeMenu(f.id, { getBoundingClientRect: () => ({ left: x, right: x, top: y, bottom: y }) });
    return true;
  }
  routeMenu(i, at) {
    const r = this.st.routes[i]; if (!r) return;
    Menu.open(at, [{ label: 'Route' }, { id: 'follow', text: 'Follow route', icon: 'play' }, '-',
      { id: 'dash', text: 'Dashed', icon: 'dash', on: !!r.dash }, { id: 'arrow', text: 'Arrows', icon: 'arrow', on: !!r.arrow }, '-',
      { id: 'del', text: 'Delete route', icon: 'trash' }], id => {
      if (id === 'follow') return this.followRoute(i);
      this.snap();
      if (id === 'del') this.st.routes.splice(i, 1);
      if (id === 'dash') r.dash = !r.dash;
      if (id === 'arrow') { if (r.arrow) delete r.arrow; else r.arrow = true; }
      this.updateSources(); this.host.changed();
    });
  }
  async followRoute(i) {
    const r = this.st.routes?.[i], m = this.map; if (!r || !m || r.pts.length < 2) return;
    this.stopFollow(); this.toggleOrbit(false); this.closeFact(); this.stopRoutes();
    const co = densify(r.pts), cum = lineWalk(co), total = cum[cum.length - 1], km = gcDist(co); if (!total) return;
    if (reduceMotion()) {
      const xs = co.map(c => c[0]), ys = co.map(c => c[1]), pad = Math.min(80, this.el.clientWidth / 6, this.el.clientHeight / 6);
      m.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: pad, maxZoom: 9, duration: 0 }); return;
    }
    /* about a quarter of the route (40-3000 km) across the short side of the panel */
    const S = Math.max(200, Math.min(this.el.clientWidth, this.el.clientHeight)), span = clamp(km / 4, 40, 3000);
    const zoom = clamp(Math.log2(40075 * Math.cos(co[0][1] * Math.PI / 180) * S / (512 * span)), 2.5, 9);
    const look = Math.min(total * .08, total / 2), head = d => { const a = Math.min(d, total - look); return gcBearing(lineAt(co, cum, a), lineAt(co, cum, a + look)); };
    const trip = this.trip = { i }; let bear = head(0);
    toast('Following the route · Esc to stop');
    this.flyCam({ center: co[0], zoom, bearing: bear, pitch: 50, speed: .8, curve: 1.42, essential: true, maxDuration: 4500 });
    await sleep(60);
    for (let k = 0; k < 150 && this.trip === trip && (settling() || m.isMoving()); k++) await sleep(80);
    if (this.trip !== trip) return;
    const T = clamp(km * 2.5, 8000, 24000); let t0 = null, last = 0;
    const step = now => {
      if (this.trip !== trip) return; t0 ??= now; const t = Math.min(1, (now - t0) / T), dt = Math.min(64, last ? now - last : 16); last = now;
      const d = total * (.5 - Math.cos(Math.PI * t) / 2), db = ((head(d) - bear + 540) % 360) - 180;
      bear += db * (1 - Math.exp(-dt / 700));
      m.jumpTo({ center: lineAt(co, cum, d), bearing: bear });
      if (t >= 1) { this.trip = null; this.host.changed(); return; }
      this.tripRaf = requestAnimationFrame(step);
    };
    this.tripRaf = requestAnimationFrame(step);
  }
  stopFollow(quiet) {
    if (!this.trip) return; this.trip = null; cancelAnimationFrame(this.tripRaf);
    if (this.map?.isMoving()) this.map.stop(); if (!quiet) this.host.changed();
  }
  updateSources() {
    const m = this.map; if (!m?.getSource('ov-routes')) return;
    m.getSource('ov-routes').setData(this.routesFC()); m.getSource('ov-area').setData(this.areaFC()); m.getSource('ov-areas')?.setData(this.areasFC());
  }
  applyPaint() {
    const m = this.map; if (!m?.getSource('ov-world')) return;
    try { m.removeFeatureState({ source: 'ov-world' }); } catch (e) { }
    Object.entries(this.st.paint || {}).forEach(([id, c]) => { try { m.setFeatureState({ source: 'ov-world', id }, { c }); } catch (e) { } });
  }
  syncTerrain() {
    const m = this.map; if (!m || !this.styleReady) return;
    if (this.st.terrain) {
      if (!m.getSource('dem')) m.addSource('dem', { type: 'raster-dem', tiles: [DEM], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Terrain: Mapzen, AWS' });
      if (this.st.style !== 'satellite' && !m.getLayer('ov-hill')) { try { m.addLayer({ id: 'ov-hill', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': .45, 'hillshade-shadow-color': '#3b3328' } }, 'ov-paint'); } catch (e) { } }
      try { m.setTerrain({ source: 'dem', exaggeration: 1.35 }); } catch (e) { }
    } else {
      try { m.setTerrain(null); } catch (e) { }
      if (m.getLayer('ov-hill')) m.removeLayer('ov-hill');
    }
  }
  /* pins: { ll, label, c, kind?, size?, minZoom? }. No kind = the plain dot of old scenes. Kinds get a white stroke icon in a coloured disc;
     size 'large' makes them bigger; minZoom hides the pin while the map is zoomed out further. Right-click or long-press opens the pin menu. */
  renderPins() {
    this.markers.forEach(mk => mk.remove()); this.markers = [];
    if (!this.map) return;
    (this.st.pins || []).forEach((p, i) => {
      const k = PIN_KINDS.includes(p.kind) && p.kind !== 'dot' ? p.kind : '';
      const e = el(`<div translate="no" class="pin${k ? ' ico k-' + k : ''}${p.size === 'large' ? ' big' : ''}" style="--c:${esc(p.c || '#ff453a')}">${k ? icon(k) : ''}<span class="lbl"></span></div>`);
      const lbl = $('.lbl', e); lbl.textContent = p.label || '';
      if (p._new) { e.classList.add('new'); delete p._new; }
      e.addEventListener('click', ev => { if (this.tool === 'pin') { ev.stopPropagation(); this.snap(); this.st.pins.splice(i, 1); this.renderPins(); this.host.changed(); } });
      e.addEventListener('dblclick', ev => { ev.stopPropagation(); this.editLabel(i, lbl); });
      e.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); this.pinMenu(i, e); });
      e.addEventListener('mousedown', ev => { if (ev.button === 2) ev.stopPropagation(); });   // keep MapLibre from starting a right-drag rotate
      let hold = null, at = null;
      e.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'touch') return; at = [ev.clientX, ev.clientY]; clearTimeout(hold); hold = setTimeout(() => { hold = null; this.pinMenu(i, e); }, 450); });
      e.addEventListener('pointermove', ev => { if (hold && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 8) { clearTimeout(hold); hold = null; } });
      ['pointerup', 'pointercancel'].forEach(t => e.addEventListener(t, () => { clearTimeout(hold); hold = null; }));
      this.markers.push(new maplibregl.Marker({ element: e, anchor: 'center' }).setLngLat(p.ll).addTo(this.map));
    });
    this.pinVis();
  }
  pinVis() {
    const z = this.map?.getZoom() ?? 0;
    this.markers.forEach((mk, i) => { const p = this.st.pins[i]; mk.getElement().classList.toggle('hid', !!(p && p.minZoom && z < p.minZoom - 1e-6)); });
  }
  pinMenu(i, e) {
    const p = this.st.pins[i]; if (!p) return;
    const kind = PIN_KINDS.includes(p.kind) ? p.kind : 'dot', mz = p.minZoom || 0, z = Math.floor(this.map.getZoom());
    const zooms = [...new Set([4, 6, 8, z])].filter(n => n > 1 && n < 19).sort((a, b) => a - b);
    Menu.open(e, [{ label: 'Pin' }, ...PIN_KINDS.map(k => ({ id: 'k:' + k, text: PIN_NAMES[k], icon: k, on: k === kind })), '-',
      { id: 's:normal', text: 'Normal size', on: p.size !== 'large' }, { id: 's:large', text: 'Large', on: p.size === 'large' }, '-',
      { label: 'Show' }, { id: 'z:0', text: 'At every zoom', on: !mz }, ...zooms.map(n => ({ id: 'z:' + n, text: tx(n === z ? 'From zoom {0} (now)' : 'From zoom {0}', n), on: mz === n })), '-',
      { id: 'label', text: 'Edit label', icon: 'edit' }, { id: 'del', text: 'Delete pin', icon: 'trash' }], id => {
      if (id === 'label') return this.editLabel(i, $('.lbl', e));
      this.snap();
      if (id === 'del') this.st.pins.splice(i, 1);
      else { const [a, v] = id.split(':');
        if (a === 'k') { if (v === 'dot') delete p.kind; else p.kind = v; }
        if (a === 's') { if (v === 'large') p.size = 'large'; else delete p.size; }
        if (a === 'z') { if (+v) p.minZoom = +v; else delete p.minZoom; } }
      this.renderPins(); this.host.changed();
    });
  }
  /* free text on the map, no pin: st.texts = [{ ll, t, c }]. Same glass look as pin labels with a colour edge; drag to move with the Text tool on */
  renderTexts() {
    this.texts.forEach(mk => mk.remove()); this.texts = [];
    if (!this.map) return; const on = this.tool === 'text';
    (this.st.texts || []).forEach((x, i) => {
      const e = el(`<div class="mtext" translate="no" style="--c:${esc(x.c || '#ffffff')}"></div>`); e.textContent = x.t || '';
      if (x._new) { e.classList.add('new'); delete x._new; }
      e.classList.toggle('drag', on);
      const mk = new maplibregl.Marker({ element: e, anchor: 'center', draggable: on }).setLngLat(x.ll).addTo(this.map);
      let moved = false;
      mk.on('dragstart', () => { moved = true; this.snap(); });
      mk.on('dragend', () => { const l = mk.getLngLat(); x.ll = [+l.lng.toFixed(4), +l.lat.toFixed(4)]; this.host.changed(); setTimeout(() => moved = false, 0); });
      e.addEventListener('click', ev => { ev.stopPropagation(); if (this.tool === 'text' && !moved && e.contentEditable !== 'true') this.editText(i); });
      e.addEventListener('dblclick', ev => { ev.stopPropagation(); this.editText(i); });
      this.texts.push(mk);
    });
  }
  editText(i, fresh) {
    const mk = this.texts[i], x = this.st.texts?.[i]; if (!mk || !x) return; const e = mk.getElement();
    mk.setDraggable(false); e.contentEditable = 'true'; e.focus();
    const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    let cancel = false;
    const done = () => {
      e.onblur = null; e.contentEditable = 'false'; const t = cancel && fresh ? '' : e.textContent.replace(/\s+/g, ' ').trim();
      if (cancel && !fresh) e.textContent = x.t;
      else if (!t) { if (fresh) this.hist.pop(); else this.snap(); this.st.texts.splice(i, 1); this.renderTexts(); if (!fresh) this.host.changed(); return; }
      else { x.t = t; e.textContent = t; this.host.changed(); }
      mk.setDraggable(this.tool === 'text');
    };
    e.onblur = done; e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === 'Escape') { ev.preventDefault(); cancel = ev.key === 'Escape'; e.blur(); } ev.stopPropagation(); };
  }
  editLabel(i, lbl) {
    lbl.contentEditable = 'true'; lbl.focus();
    const r = document.createRange(); r.selectNodeContents(lbl); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    const done = () => { lbl.contentEditable = 'false'; const t = lbl.textContent.trim(); if (this.st.pins[i]) { this.st.pins[i].label = t; } lbl.textContent = t; this.host.changed(); };
    lbl.onblur = done; lbl.onkeydown = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); lbl.blur(); } e.stopPropagation(); };
  }
  /* ----- interaction ----- */
  snap() { this.stopRoutes(); this.hist.push(clone({ paint: this.st.paint, pins: this.st.pins, texts: this.st.texts || [], routes: this.st.routes, areas: this.st.areas || [], area: this.st.area })); if (this.hist.length > 50) this.hist.shift(); }
  undo() { const s = this.hist.pop(); if (!s) return toast('Nothing to undo'); Object.assign(this.st, s); this.applyPaint(); this.updateSources(); this.renderPins(); this.renderTexts(); this.host.changed(); }
  onClick(e) {
    const m = this.map;
    if (this.tool === 'paint') {
      const f = m.queryRenderedFeatures(e.point, { layers: ['ov-paint'] })[0]; if (!f) return;
      const id = f.id ?? f.properties.code; this.snap();
      if (this.st.paint[id] === App.color) delete this.st.paint[id]; else this.st.paint[id] = App.color;
      this.applyPaint(); this.host.changed();
    } else if (this.tool === 'pin') {
      this.snap(); this.st.pins.push({ ll: [+e.lngLat.lng.toFixed(4), +e.lngLat.lat.toFixed(4)], label: '', c: App.color, _new: 1 });
      this.renderPins(); const k = this.st.pins.length - 1; const lbl = $('.lbl', this.markers[k].getElement()); this.editLabel(k, lbl);
    } else if (this.tool === 'text') {
      if (document.activeElement?.classList.contains('mtext')) return document.activeElement.blur();
      this.snap(); (this.st.texts = this.st.texts || []).push({ ll: [+e.lngLat.lng.toFixed(4), +e.lngLat.lat.toFixed(4)], t: '', c: App.color, _new: 1 });
      this.renderTexts(); this.editText(this.st.texts.length - 1, true);
    } else if (this.tool === 'route' || this.tool === 'poly' || this.tool === 'measure') {
      const p = [+e.lngLat.lng.toFixed(4), +e.lngLat.lat.toFixed(4)]; const last = this.draft[this.draft.length - 1];
      if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 1e-4) this.draft.push(p);
      this.drawDraft(e.lngLat); if (this.tool === 'measure') this.measureChip();
    } else if (!this.tool) this.factAt(e);
  }
  /* Country fact card: a plain click on a country (no tool, not zoomed in to street level) shows Wikidata facts; waits out a double-click */
  factAt(e) {
    const m = this.map; clearTimeout(this.factT); if (m.getZoom() > 7) return;
    const f = m.queryRenderedFeatures(e.point, { layers: ['ov-paint'] })[0]; if (!f) return;
    const code = String(f.id ?? f.properties.code), name = f.properties.name || '', ll = e.lngLat;
    this.factT = setTimeout(() => this.openFact(code, name, ll), 280);
  }
  openFact(code, name, ll) {
    this.closeFact(); if (!this.map) return;
    const e = el(`<div class="fact glass" role="dialog" aria-label="Country facts"><div class="fact-h"><span class="fact-flag"></span><b></b><button class="ib fact-x" title="Close (Esc)">${icon('close')}</button></div><dl class="loading"><dt>Loading facts…</dt></dl><button class="fact-w" title="Open the article in a Wikipedia panel">${icon('wiki')}<span>Open in Wikipedia</span></button></div>`);
    $('b', e).textContent = name;
    ['mousedown', 'touchstart', 'pointerdown', 'dblclick', 'wheel'].forEach(t => e.addEventListener(t, ev => ev.stopPropagation()));
    $('.fact-x', e).onclick = () => this.closeFact();
    const f = this.fact = { code, name, data: null, el: e };
    $('.fact-w', e).onclick = () => { const t = f.data?.title || FACT_NAMES[name] || name; this.closeFact(); App.openWiki(t, App.lang); };
    f.mk = new maplibregl.Marker({ element: e, anchor: 'top-left' }).setLngLat(ll).addTo(this.map); this.placeFact();
    try { this.map.setFeatureState({ source: 'ov-world', id: code }, { hover: true }); } catch (x) { }
    f.off = ev => { if (!e.contains(ev.target)) this.closeFact(); };
    document.addEventListener('pointerdown', f.off, true);
    Facts.get(code, name).then(d => { if (this.fact === f) this.fillFact(d); });
  }
  fillFact(d) {
    const f = this.fact, e = f.el, dl = $('dl', e); f.data = d; dl.className = ''; dl.textContent = '';
    if (d?.name) $('b', e).textContent = d.name;
    const flag = d && Facts.flagUrl(d.flag);
    if (flag) { const img = new Image(); img.alt = ''; img.onerror = () => img.remove(); img.src = flag; $('.fact-flag', e).append(img); }
    const rows = d ? [['Capital', d.capital.join(', ')], ['Population', fmtBig(d.population)], ['Area', fmtArea(d.area)], ['GDP', fmtBig(d.gdp, true)], ['Head of state', d.head.join(', ')]].filter(r => r[1]) : [];
    if (!rows.length) { dl.className = 'loading'; dl.append(el('<dt></dt>')); $('dt', dl).textContent = NET.ok ? 'No facts found for this place.' : 'Facts need an internet connection.'; }
    rows.forEach(([k, v]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); });
    this.placeFact();
  }
  /* beside the click when it fits, otherwise centred above/below it; kept inside the panel and clear of the attribution chip and the toolbar (measured, so it stays right after the facts load) */
  placeFact() {
    const f = this.fact; if (!f?.mk) return;
    const e = f.el, r0 = this.el.getBoundingClientRect(), w = r0.width, h = r0.height, pt = this.map.project(f.mk.getLngLat());
    const cw = Math.min(300, w - 24); e.style.width = cw + 'px'; const ch = Math.max(e.offsetHeight, 230);   // loaded card is about 230 px: decide once, no jump when facts arrive
    let x = pt.x + 10;
    if (x + cw > w - 8) x = pt.x - 10 - cw >= 8 ? pt.x - 10 - cw : Math.max(8, Math.min(w - 8 - cw, pt.x - cw / 2));
    const obst = [$('.maplibregl-ctrl-bottom-right', this.el), this.tb, $('#dock')].filter(o => o?.getClientRects().length).map(o => o.getBoundingClientRect()).filter(r => r.width && r.left - r0.left < x + cw + 8 && r.right - r0.left > x - 8);
    const lim = Math.min(h - 8, ...obst.map(r => r.top - r0.top - 8));
    let y = pt.y + 10;
    if (y + ch > lim) y = Math.max(8, Math.min(pt.y - 10, lim) - ch);
    f.mk.setOffset([Math.round(x - pt.x), Math.round(y - pt.y)]);
  }
  closeFact() {
    clearTimeout(this.factT); const f = this.fact; if (!f) return; this.fact = null;
    document.removeEventListener('pointerdown', f.off, true); f.mk?.remove();
    if (this.tool !== 'paint') try { this.map?.setFeatureState({ source: 'ov-world', id: f.code }, { hover: false }); } catch (x) { }
  }
  onMove(e) {
    const m = this.map;
    if (this.tool === 'paint') {
      const f = m.queryRenderedFeatures(e.point, { layers: ['ov-paint'] })[0]; const id = f ? (f.id ?? f.properties.code) : null;
      if (id !== this.hoverId) {
        if (this.hoverId != null) try { m.setFeatureState({ source: 'ov-world', id: this.hoverId }, { hover: false }); } catch (x) { }
        this.hoverId = id; if (id != null) try { m.setFeatureState({ source: 'ov-world', id }, { hover: true }); } catch (x) { }
      }
    } else if ((this.tool === 'route' || this.tool === 'poly' || this.tool === 'measure') && this.draft.length) { this.drawDraft(e.lngLat); if (this.tool === 'measure') this.measureChip(e.lngLat); }
  }
  /* Measure tool: a glass chip at the last point with the live great-circle total (km or nautical miles); Keep turns it into a route + a distance label */
  measureChip(ll) {
    const pts = ll ? [...this.draft, [ll.lng, ll.lat]] : this.draft;
    if (!this.draft.length) { this.mchip?.remove(); this.mchip = null; return; }
    if (!this.mchip) {
      const e = el(`<div class="mchip"><b></b><button data-u title="Switch units (km / nautical miles)"></button><button data-k title="Keep as a route with its distance">Keep</button></div>`);
      ['mousedown', 'touchstart', 'pointerdown', 'dblclick'].forEach(t => e.addEventListener(t, ev => ev.stopPropagation()));
      e.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target.closest('[data-u]')) { MUNIT = MUNIT === 'km' ? 'nmi' : 'km'; this.measureChip(); } if (ev.target.closest('[data-k]')) this.keepMeasure(); });
      this.mchip = new maplibregl.Marker({ element: e, anchor: 'left', offset: [14, 0] }).setLngLat(this.draft[this.draft.length - 1]).addTo(this.map);
    }
    const e = this.mchip.getElement(); this.mchip.setLngLat(this.draft[this.draft.length - 1]);
    $('b', e).textContent = fmtDist(gcDist(pts)); $('[data-u]', e).textContent = MUNIT; $('[data-k]', e).hidden = this.draft.length < 2;
  }
  clearMeasure() { this.draft = []; this.map?.getSource('ov-draft')?.setData(EMPTY_FC); this.mchip?.remove(); this.mchip = null; }
  keepMeasure() {
    const pts = this.draft; if (pts.length < 2) return;
    this.snap(); this.st.routes.push({ pts, c: App.color, dash: false });
    (this.st.texts = this.st.texts || []).push({ ll: pts[pts.length - 1], t: fmtDist(gcDist(pts)), c: App.color, _new: 1 });
    this.clearMeasure(); this.updateSources(); this.renderTexts(); this.host.changed(); toast('Kept as a route');
  }
  drawDraft(ll) {
    let pts = ll ? [...this.draft, [ll.lng, ll.lat]] : this.draft; if (this.tool === 'poly' && pts.length > 2) pts = [...pts, pts[0]];
    this.map.getSource('ov-draft')?.setData(pts.length > 1 ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: densify(pts) } }] } : EMPTY_FC);
  }
  finishRoute() {
    if (this.tool === 'poly') { if (this.draft.length > 2) { this.snap(); (this.st.areas = this.st.areas || []).push({ pts: this.draft, c: App.color }); this.updateSources(); this.host.changed(); toast('Area added'); } }
    else if (this.draft.length > 1) { this.snap(); this.st.routes.push({ pts: this.draft, c: App.color, dash: this.dash, ...(this.arrow ? { arrow: true } : {}), ...(this.anim ? { anim: true } : {}) }); this.updateSources(); this.host.changed(); toast('Route added'); }
    this.draft = []; this.map.getSource('ov-draft')?.setData(EMPTY_FC);
  }
  setTool(t) {
    if ((this.tool === 'route' || this.tool === 'poly') && this.draft.length) this.finishRoute();
    this.clearMeasure();
    this.closeFact(); this.tool = this.tool === t ? null : t;
    if (this.hoverId != null) { try { this.map.setFeatureState({ source: 'ov-world', id: this.hoverId }, { hover: false }); } catch (e) { } this.hoverId = null; }
    this.el.classList.toggle('tool', !!this.tool);
    const tx = this.tool === 'text'; this.texts.forEach(mk => { if (mk.getElement().contentEditable !== 'true') mk.setDraggable(tx); mk.getElement().classList.toggle('drag', tx); });
    if (this.map) { (this.tool === 'route' || this.tool === 'poly' || this.tool === 'measure') ? this.map.doubleClickZoom.disable() : this.map.doubleClickZoom.enable(); }
    if (this.tool === 'route') toast('Click to add points · double-click or Enter to finish');
    if (this.tool === 'pin') toast('Click to drop a pin · double-click a label to edit');
    if (this.tool === 'paint') toast('Click countries to colour them');
    if (this.tool === 'text') toast('Click to write on the map · Enter to finish · drag to move');
    if (this.tool === 'measure') toast('Click points to measure · Esc clears');
    if (this.tool === 'poly') toast('Click around an area · double-click or Enter to close it');
    this.syncToolbar();
  }
  toggleOrbit(on = !this.orbiting) {
    if (on) this.stopFollow(); this.orbiting = on; cancelAnimationFrame(this.orbitRaf);
    if (on && this.map) {
      let last = performance.now();
      const step = t => {
        if (!this.orbiting) return; const dt = Math.min(64, t - last); last = t; const m = this.map;
        if (m.getZoom() < 3.6) { const c = m.getCenter(); m.jumpTo({ center: [c.lng + dt * .0045, c.lat] }); } else m.jumpTo({ bearing: m.getBearing() + dt * .007 });
        this.orbitRaf = requestAnimationFrame(step);
      };
      this.orbitRaf = requestAnimationFrame(step);
    } else if (this.map) this.host.changed();
    this.syncToolbar();
  }
  setProj(p) { this.st.proj = p; try { this.map?.setProjection({ type: p === 'globe' ? 'globe' : 'mercator' }); } catch (e) { } this.syncToolbar(); this.host.changed(); }
  swapStyle() {
    const m = this.map; if (!m) return; this.styleReady = false;
    try { if (m.getTerrain && m.getTerrain()) m.setTerrain(null); } catch (e) { }
    this.markers.forEach(mk => mk.remove()); this.markers = [];
    m.setStyle(baseStyle(this.st.style, this.st.labels, this.st.proj), { diff: false });
  }
  setStyle(s, labels = this.st.labels) {
    if (s === this.st.style && labels === this.st.labels) return;
    if (!NET.ok && (s === 'satellite' || s === 'streets')) toast('Satellite and street maps need internet');
    this.st.style = s; this.st.labels = labels; this.swapStyle(); this.syncToolbar(); this.host.changed();
  }
  async goTo(p) {
    await this.ready; const m = this.map; if (!m) return;
    this.toggleOrbit(false);
    const dur = reduceMotion() ? { duration: 0 } : {};
    if (p.extent && p.extent.length === 4) {
      const [w, n, e, s] = p.extent; const W = this.el.clientWidth, H = this.el.clientHeight, pad = Math.min(80, W / 6, H / 6);
      m.fitBounds([[w, s], [e, n]], { padding: { top: pad + 30, bottom: pad + 40, left: pad, right: pad }, maxZoom: 12, pitch: m.getPitch(), bearing: m.getBearing(), essential: true, speed: .8, curve: 1.45, ...dur });
    } else this.flyCam({ center: [p.lng, p.lat], zoom: p.zoom ?? KIND_ZOOM[p.kind] ?? 9, speed: .8, curve: 1.45, essential: true, ...dur });
    this.st.place = p.name || '';
    this.snap(); this.st.area = null; this.updateSources(); this.host.changed();
    const poly = await fetchArea(p); if (poly) { this.st.area = { name: p.name, geojson: poly }; this.updateSources(); this.host.changed(); }
  }
  clearMenu(btn) {
    Menu.open(btn, [{ id: 'paint', text: 'Clear coloured countries', icon: 'paint' }, { id: 'pins', text: 'Clear pins', icon: 'pin' }, { id: 'routes', text: 'Clear routes', icon: 'route' }, { id: 'texts', text: 'Clear text', icon: 'text' }, { id: 'areas', text: 'Clear drawn areas', icon: 'poly' }, { id: 'area', text: 'Clear highlighted area', icon: 'search' }, '-', { id: 'all', text: 'Clear everything', icon: 'trash' }], id => {
      this.snap();
      if (id === 'paint' || id === 'all') this.st.paint = {};
      if (id === 'pins' || id === 'all') this.st.pins = [];
      if (id === 'routes' || id === 'all') this.st.routes = [];
      if (id === 'texts' || id === 'all') this.st.texts = [];
      if (id === 'areas' || id === 'all') this.st.areas = [];
      if (id === 'area' || id === 'all') { this.st.area = null; }
      this.applyPaint(); this.updateSources(); this.renderPins(); this.renderTexts(); this.host.changed();
    }, { up: true });
  }
  /* ----- toolbar ----- */
  buildToolbar() {
    const tb = el(`<div class="tb glass chrome">
      <button class="tb-txt" data-a="style">${icon('layers')}<span></span></button>
      <button class="ib" data-a="proj"></button>
      <button class="ib" data-a="terrain" title="3D terrain">${icon('mountain')}</button>
      <button class="ib" data-a="lyr" title="Map layers from files">${icon('mapl')}</button>
      <span class="sep"></span>
      <button class="ib" data-a="paint" title="Colour countries">${icon('paint')}</button>
      <button class="ib" data-a="pin" title="Drop pins">${icon('pin')}</button>
      <button class="ib" data-a="route" title="Draw a route">${icon('route')}</button>
      <button class="ib" data-a="poly" title="Draw an area">${icon('poly')}</button>
      <button class="ib" data-a="text" title="Write on the map">${icon('text')}</button>
      <button class="ib" data-a="measure" title="Measure distance">${icon('ruler')}</button>
      <span class="grp" data-g="tool" hidden><span class="sep"></span><span class="grp sws"></span><button class="sw cbtn" data-a="color" title="Colour"><i></i></button><button class="ib" data-a="dash" title="Dashed route">${icon('dash')}</button><button class="ib" data-a="arrow" title="Arrows on new routes">${icon('arrow')}</button><button class="ib" data-a="anim" title="Draw on entry: routes draw themselves when the scene opens">${icon('drawon')}</button><button class="ib" data-a="undo" title="Undo (${MOD}Z)">${icon('undo')}</button></span>
      <span class="sep"></span>
      <button class="ib" data-a="orbit" title="Spin slowly (O)">${icon('orbit')}</button>
      <button class="ib" data-a="find" title="Find a place">${icon('search')}</button>
      <button class="ib" data-a="clear" title="Clear">${icon('trash')}</button>
    </div>`);
    const sws = $('.sws', tb);
    COLORS.slice(0, 6).forEach(c => { const b = el(`<button class="sw" data-c="${c}" style="--c:${c}" aria-label="Colour"><i></i></button>`); b.onclick = () => { App.color = c; this.syncToolbar(); }; sws.append(b); });
    tb.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; const b = e.target.closest('[data-a]');
      if (a === 'style') Menu.open(b, [...Object.entries(MAP_STYLES).map(([k, v]) => ({ id: k, text: v.name + (!NET.ok && (k === 'satellite' || k === 'streets') ? ' (needs internet)' : ''), icon: k === 'satellite' ? 'sat' : k === 'streets' ? 'flat' : 'globe', on: k === this.st.style })), '-', { id: 'labels', text: this.st.labels ? 'Hide labels' : 'Show labels', icon: 'text' }], id => id === 'labels' ? this.setStyle(this.st.style, !this.st.labels) : this.setStyle(id), { up: true });
      if (a === 'proj') this.setProj(this.st.proj === 'globe' ? 'flat' : 'globe');
      if (a === 'terrain') { this.st.terrain = !this.st.terrain; this.syncTerrain(); if (this.st.terrain && this.map && this.map.getPitch() < 40) this.map.easeTo({ pitch: 62, duration: 1400 }); this.syncToolbar(); this.host.changed(); }
      if (a === 'paint' || a === 'pin' || a === 'route' || a === 'poly' || a === 'text' || a === 'measure') this.setTool(a);
      if (a === 'dash') { this.dash = !this.dash; this.syncToolbar(); }
      if (a === 'arrow') { this.arrow = !this.arrow; this.syncToolbar(); }
      if (a === 'anim') this.setAnim(!this.anim);
      if (a === 'undo') this.undo();
      if (a === 'color') colorMenu(b, COLORS.slice(0, 6), () => this.syncToolbar());
      if (a === 'orbit') this.toggleOrbit();
      if (a === 'find') Palette.open('');
      if (a === 'clear') this.clearMenu(b);
      if (a === 'lyr') this.layerPanel(b);
    });
    this.tb = tb; this.host.body.append(tb); this.syncToolbar();
  }
  /* one switch per panel: every route (and the next ones drawn) draws itself on entry, or appears at once */
  setAnim(on) {
    this.anim = on; const rs = this.st.routes || [];
    if (rs.length) { this.snap(); rs.forEach(r => { if (on) r.anim = true; else delete r.anim; }); this.host.changed(); }
    toast(on ? 'Routes draw themselves when this scene opens' : 'Routes appear at once');
    this.syncToolbar(); if (on && rs.length) this.playRoutes();
  }
  syncToolbar() {
    const tb = this.tb; if (!tb) return; const q = a => $(`[data-a=${a}]`, tb);
    $('span', q('style')).textContent = MAP_STYLES[this.st.style]?.name || 'Atlas';
    q('proj').innerHTML = icon(this.st.proj === 'globe' ? 'globe' : 'flat'); q('proj').title = this.st.proj === 'globe' ? 'Switch to a flat map (G)' : 'Switch to the globe (G)';
    q('terrain').classList.toggle('on', !!this.st.terrain); q('lyr').classList.toggle('has', (this.st.layers || []).some(l => !l.hidden));
    ['paint', 'pin', 'route', 'poly', 'text', 'measure'].forEach(t => q(t).classList.toggle('on', this.tool === t));
    $('[data-g=tool]', tb).hidden = !this.tool; q('dash').hidden = this.tool !== 'route'; q('dash').classList.toggle('on', this.dash);
    q('arrow').hidden = this.tool !== 'route'; q('arrow').classList.toggle('on', this.arrow);
    q('anim').hidden = this.tool !== 'route'; q('anim').classList.toggle('on', this.anim);
    q('orbit').classList.toggle('on', !!this.orbiting);
    $$('.sw', tb).forEach(s => s.classList.toggle('on', s.dataset.c === App.color)); q('color').style.setProperty('--c', App.color);
  }
  key(e) {
    if (e.key === 'Escape' && this.trip) { this.stopFollow(); return true; }
    if (e.key === 'Escape' && this.fact) { this.closeFact(); return true; }
    if (e.key === 'Enter' && (this.tool === 'route' || this.tool === 'poly')) { this.finishRoute(); return true; }
    if (e.key === 'Escape' && this.tool === 'measure' && this.draft.length) { this.clearMeasure(); return true; }
    if (e.key === 'Escape' && this.tool) { this.draft = []; this.map?.getSource('ov-draft')?.setData(EMPTY_FC); this.setTool(this.tool); return true; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { this.undo(); return true; }
    if ((e.key === '[' || e.key === ']') && this.ybar && !e.metaKey && !e.ctrlKey && !e.altKey) { this.stepYear(e.key === '[' ? -1 : 1); return true; }
    return false;
  }
  /* ----- state ----- */
  apply(st, opts = {}) {
    this.closeFact(); this.stopRoutes(); this.stopFollow(true); const prev = this.st; this.st = Object.assign(defaultState('map'), st); this.hist = [];
    this.anim = (this.st.routes || []).some(r => r.anim);
    if (this.tool) this.setTool(this.tool);
    this.toggleOrbit(false);
    if (!this.map) return;
    if (prev.style !== this.st.style || prev.labels !== this.st.labels) this.swapStyle();
    else { try { this.map.setProjection({ type: this.st.proj === 'globe' ? 'globe' : 'mercator' }); } catch (e) { } this.syncTerrain(); this.applyPaint(); this.updateSources(); this.syncLayers(); this.renderPins(); this.renderTexts(); }
    const c = this.st.cam, o = { center: c.center, zoom: this.fitZoom(c), bearing: c.bearing || 0, pitch: c.pitch || 0 };
    if (opts.animate && opts.fly !== 'cut' && !reduceMotion()) this.flyCam({ ...o, ...(FLY[opts.fly] || FLY.normal), essential: true }); else this.map.jumpTo(o);
    if (opts.animate) this.playRoutes();
    this.syncToolbar();
  }
  serialize() {
    const s = clone(this.st); (s.pins || []).forEach(p => delete p._new); (s.texts || []).forEach(x => delete x._new);
    if (this.map) { const c = this.map.getCenter(); s.cam = { center: [+c.lng.toFixed(4), +c.lat.toFixed(4)], zoom: +this.map.getZoom().toFixed(2), bearing: +this.map.getBearing().toFixed(1), pitch: +this.map.getPitch().toFixed(1), h: Math.round(this.size()) }; }
    return s;
  }
  title() { return this.st.place || tx(this.st.proj === 'globe' ? 'Globe' : 'Map'); }
  destroy() { this.trip = null; cancelAnimationFrame(this.tripRaf); this.closeFact(); this.drawRun = null; cancelAnimationFrame(this.drawRaf); this.toggleOrbit(false); this.ro?.disconnect(); removeEventListener('stage-settled', this.onSettled); this.markers.forEach(m => m.remove()); this.texts.forEach(m => m.remove()); this.mchip?.remove(); try { this.map?.remove(); } catch (e) { } }
};

/* arrowhead pointing along the line (+x), in the route's colour with a thin dark edge; 2x pixels */
function arrowImg(c) {
  const k = document.createElement('canvas'); k.width = k.height = 48; const g = k.getContext('2d');
  g.beginPath(); g.moveTo(41, 24); g.lineTo(11, 8); g.lineTo(18, 24); g.lineTo(11, 40); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke(); g.fillStyle = /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#0a84ff'; g.fill();
  return g.getImageData(0, 0, 48, 48);
}

/* outline of a searched place (country, region, city) from OpenStreetMap */
async function fetchArea(p) {
  if (!NET.ok || p.noArea) return null;
  try {
    let r;
    if (p.osm && /^[RW]$/.test(p.osm.type)) r = await getJSON(`https://nominatim.openstreetmap.org/lookup?osm_ids=${p.osm.type}${p.osm.id}&format=json&polygon_geojson=1&polygon_threshold=0.004`);
    else if (p.query) {
      r = await getJSON(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(p.query)}&format=json&limit=1&polygon_geojson=1&polygon_threshold=0.004`);
      if (r?.[0] && p.lat != null) { const d = Math.hypot(+r[0].lat - p.lat, (+r[0].lon - p.lng) * Math.cos(p.lat * Math.PI / 180)); if (d > 4) return null; }
    }
    const g = r?.[0]?.geojson; return g && /Polygon/.test(g.type) ? g : null;
  } catch (e) { return null; }
}
