/* ---------- map layers from files: GeoJSON, TopoJSON, KML ----------
   st.layers = [{fileId, c, opacity, hidden?}] on a map panel. The file stays in FileDB; the parsed features are cached per file id.
   Each layer gets source `ov-L-<file id>` and four style layers (fill, line, circle, label) under the searched-area outline,
   added again after every style change (addOverlays → syncLayers). */
const LAYER_OPACITY = .35;
const GeoFiles = {
  cache: new Map(),
  /* → {fc, bbox, n} or null (file missing or unreadable) */
  get(id) {
    if (!this.cache.has(id)) this.cache.set(id, (async () => {
      const rec = await FileDB.get(id); if (!rec?.blob) return null;
      try { const fc = parseGeo(await rec.blob.text()); return fc.features.length ? { fc, bbox: geoBBox(fc), n: fc.features.length, name: rec.name } : null; }
      catch (e) { console.warn('layer file', rec.name, e); return null; }
    })().then(r => { if (!r) this.cache.delete(id); return r; }));
    return this.cache.get(id);
  }
};
/* any of the three formats → a plain FeatureCollection; every feature gets `_label` (its name, if it has one) */
function parseGeo(text) {
  const t = text.replace(/^﻿/, '').trimStart();
  let fc = t.startsWith('<') ? kmlToFC(t) : null;
  if (!fc) {
    const o = JSON.parse(t);
    if (o.type === 'Topology') fc = { type: 'FeatureCollection', features: Object.values(o.objects || {}).flatMap(obj => { const f = topojson.feature(o, obj); return f.type === 'FeatureCollection' ? f.features : [f]; }) };
    else if (o.type === 'FeatureCollection') fc = o;
    else if (o.type === 'Feature') fc = { type: 'FeatureCollection', features: [o] };
    else if (o.type === 'GeometryCollection') fc = { type: 'FeatureCollection', features: (o.geometries || []).map(g => ({ type: 'Feature', properties: {}, geometry: g })) };
    else if (o.type && o.coordinates) fc = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: o }] };
    else throw new Error('not GeoJSON');
  }
  const features = (fc.features || []).filter(f => f?.geometry && (f.geometry.coordinates || f.geometry.geometries)).map(f => {
    const p = f.properties && typeof f.properties === 'object' ? f.properties : {};
    const nm = p.name ?? p.NAME ?? p.Name ?? p.title ?? p.label ?? '';
    return { type: 'Feature', properties: { ...p, _label: typeof nm === 'string' || typeof nm === 'number' ? String(nm).slice(0, 80) : '' }, geometry: f.geometry };
  });
  return { type: 'FeatureCollection', features };
}
function kmlToFC(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml'); if (doc.querySelector('parsererror')) throw new Error('bad KML');
  const kids = (n, tag) => [...n.children].filter(c => c.localName === tag);
  const coords = n => (n?.textContent || '').trim().split(/\s+/).map(s => s.split(',').map(Number)).filter(a => a.length >= 2 && isFinite(a[0]) && isFinite(a[1])).map(a => [a[0], a[1]]);
  const ring = b => coords(b?.getElementsByTagNameNS('*', 'coordinates')[0]);
  const geom = n => {
    switch (n.localName) {
      case 'Point': { const c = coords(kids(n, 'coordinates')[0]); return c.length ? { type: 'Point', coordinates: c[0] } : null; }
      case 'LineString': { const c = coords(kids(n, 'coordinates')[0]); return c.length > 1 ? { type: 'LineString', coordinates: c } : null; }
      case 'Polygon': { const o = ring(kids(n, 'outerBoundaryIs')[0]); return o.length > 2 ? { type: 'Polygon', coordinates: [o, ...kids(n, 'innerBoundaryIs').map(ring).filter(r => r.length > 2)] } : null; }
      case 'MultiGeometry': { const g = [...n.children].map(geom).filter(Boolean); return g.length ? { type: 'GeometryCollection', geometries: g } : null; }
      default: return null;
    }
  };
  const features = [];
  for (const pm of doc.getElementsByTagNameNS('*', 'Placemark')) {
    const g = [...pm.children].map(geom).find(Boolean); if (!g) continue;
    const props = { name: kids(pm, 'name')[0]?.textContent.trim() || '' };
    /* a MultiGeometry of one kind becomes a Multi* geometry (style-layer filters stay simple) */
    if (g.type === 'GeometryCollection') {
      const ts = new Set(g.geometries.map(x => x.type));
      if (ts.size === 1 && !ts.has('GeometryCollection')) { const t0 = g.geometries[0].type; features.push({ type: 'Feature', properties: props, geometry: { type: 'Multi' + t0, coordinates: g.geometries.map(x => x.coordinates) } }); }
      else g.geometries.forEach(x => features.push({ type: 'Feature', properties: props, geometry: x }));
    } else features.push({ type: 'Feature', properties: props, geometry: g });
  }
  return { type: 'FeatureCollection', features };
}
function geoBBox(fc) {
  const b = [180, 90, -180, -90];
  const walk = c => { if (typeof c[0] === 'number') { if (c[0] < b[0]) b[0] = c[0]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[1] > b[3]) b[3] = c[1]; } else c.forEach(walk); };
  const g = x => { if (x.type === 'GeometryCollection') x.geometries.forEach(g); else walk(x.coordinates); };
  fc.features.forEach(f => g(f.geometry));
  return b[0] <= b[2] ? b : null;
}
const POLY_T = ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false];
const POINT_T = ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false];

Object.assign(VIEWS.map.prototype, {
  /* (re)build the style layers for st.layers: after a style load, apply(), or an edit in the layer panel */
  async syncLayers() {
    const m = this.map; if (!m || !this.styleReady) return;
    const tok = this.lyrTok = {}, ls = this.st.layers || [], want = new Set(ls.map(l => 'ov-L-' + l.fileId));
    try {
      m.getStyle().layers.forEach(L => { if (L.id.startsWith('ov-L-') && !want.has(L.source)) m.removeLayer(L.id); });
      Object.keys(m.getStyle().sources).forEach(s => { if (s.startsWith('ov-L-') && !want.has(s)) m.removeSource(s); });
    } catch (e) { }
    for (const l of ls) {
      const g = await GeoFiles.get(l.fileId); if (tok !== this.lyrTok || !this.styleReady || this.map !== m) return;
      if (!g) continue;
      const s = 'ov-L-' + l.fileId, c = l.c || '#ff9f0a', op = l.opacity ?? LAYER_OPACITY, vis = l.hidden ? 'none' : 'visible';
      try {
        if (!m.getSource(s)) m.addSource(s, { type: 'geojson', data: g.fc });
        const before = m.getLayer('ov-area-glow') ? 'ov-area-glow' : undefined, add = o => { if (!m.getLayer(o.id)) m.addLayer(o, before); };
        add({ id: s + '-fill', type: 'fill', source: s, filter: POLY_T, paint: {} });
        add({ id: s + '-line', type: 'line', source: s, filter: ['!', POINT_T], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.2, 6, 2.4] } });
        add({ id: s + '-pt', type: 'circle', source: s, filter: POINT_T, paint: { 'circle-radius': 5, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.5 } });
        add({ id: s + '-lbl', type: 'symbol', source: s, filter: ['!=', ['get', '_label'], ''], layout: { 'text-field': ['get', '_label'], 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 10.5, 6, 15], 'text-max-width': 8, 'text-offset': ['case', POINT_T, ['literal', [0, 1.1]], ['literal', [0, 0]]], 'text-anchor': ['case', POINT_T, 'top', 'center'] }, paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(0,0,0,.75)', 'text-halo-width': 1.4 } });
        m.setPaintProperty(s + '-fill', 'fill-color', c); m.setPaintProperty(s + '-fill', 'fill-opacity', op);
        m.setPaintProperty(s + '-line', 'line-color', c); m.setPaintProperty(s + '-line', 'line-opacity', Math.min(1, .55 + op));
        m.setPaintProperty(s + '-pt', 'circle-color', c);
        ['fill', 'line', 'pt', 'lbl'].forEach(k => m.setLayoutProperty(`${s}-${k}`, 'visibility', vis));
      } catch (e) { console.warn('layer', e); }
    }
  },
  /* add a library file as a layer (or show it again if it is already here), then frame it */
  async addLayer(fileId) {
    const g = await GeoFiles.get(fileId);
    if (!g) return toast('That file has no map shapes Stage can read');
    const ls = this.st.layers = this.st.layers || [];
    let l = ls.find(x => x.fileId === fileId);
    if (l) delete l.hidden; else { l = { fileId, c: COLORS[(ls.length + 2) % 6], opacity: LAYER_OPACITY }; ls.push(l); }
    this.syncLayers(); this.host.changed(); this.fitLayer(fileId);
    toast(tx('Added “{0}” to the map', g.name));
  },
  async fitLayer(fileId) {
    const g = await GeoFiles.get(fileId); await this.ready; const m = this.map; if (!g?.bbox || !m) return;
    const [w, s, e, n] = g.bbox, W = this.el.clientWidth, H = this.el.clientHeight, pad = Math.min(80, W / 6, H / 6);
    if (e - w < 1e-6 && n - s < 1e-6) return this.flyCam({ center: [w, s], zoom: Math.max(m.getZoom(), 6), essential: true, ...(reduceMotion() ? { duration: 0 } : {}) });
    m.fitBounds([[w, Math.max(s, -80)], [e, Math.min(n, 84)]], { padding: { top: pad + 30, bottom: pad + 40, left: pad, right: pad }, maxZoom: 9, essential: true, speed: .9, ...(reduceMotion() ? { duration: 0 } : {}) });
  },
  /* the toolbar's layer list: show/hide, colour, opacity, remove; add from the library or a new file */
  async layerPanel(btn) {
    const files = (await FileDB.list()).filter(f => fileKind(f) === 'geo'), ls = this.st.layers || [];
    const p = el(`<div class="menu glass lyrs" role="dialog" aria-label="Map layers"><div class="lbl">Map layers</div></div>`);
    const reopen = () => this.layerPanel(btn), edit = () => { this.syncLayers(); this.host.changed(); };
    for (const l of ls) {
      const g = await GeoFiles.get(l.fileId), rec = files.find(f => f.id === l.fileId);
      const r = el(`<div class="lyr${l.hidden ? ' off' : ''}">
        <button class="ib" data-a="vis" title="${l.hidden ? 'Show layer' : 'Hide layer'}" aria-label="${l.hidden ? 'Show layer' : 'Hide layer'}">${icon(l.hidden ? 'eyeoff' : 'eye')}</button>
        <button class="ib" data-a="col" title="Layer colour" aria-label="Layer colour"><i class="mdot" style="background:${esc(l.c)}"></i></button>
        <button class="nm" data-a="fit" title="Show the whole layer" translate="no"></button>
        <input type="range" min="0" max="0.8" step="0.05" title="Fill opacity" aria-label="Fill opacity">
        <button class="ib" data-a="del" title="Remove from this map" aria-label="Remove from this map">${icon('close')}</button></div>`);
      $('.nm', r).textContent = g?.name || rec?.name || tx('Missing file'); if (!g) { r.classList.add('miss'); $('.nm', r).title = tx('That file is not in this browser’s library'); }
      const rg = $('input', r); rg.value = l.opacity ?? LAYER_OPACITY;
      rg.oninput = () => { l.opacity = +rg.value; this.syncLayers(); }; rg.onchange = () => this.host.changed();
      r.addEventListener('click', e => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (a === 'vis') { if (l.hidden) delete l.hidden; else l.hidden = true; edit(); reopen(); }
        if (a === 'fit' && g) { Menu.close(); this.fitLayer(l.fileId); }
        if (a === 'del') { ls.splice(ls.indexOf(l), 1); edit(); reopen(); }
        if (a === 'col') Menu.open(btn, COLORS.slice(0, 6).map(c => ({ id: c, text: COLOR_NAMES[c], dot: c, on: c === l.c })), c => { l.c = c; edit(); reopen(); }, { up: true });
      });
      p.append(r);
    }
    if (!ls.length) p.append(el('<p class="lyr-note">Show borders, routes or places from a GeoJSON, TopoJSON or KML file.</p>'));
    p.append(el('<hr>'));
    const item = (ic, text, fn) => { const b = el(`<button class="mi">${icon(ic)}<span translate="no"></span></button>`); $('span', b).textContent = text; b.onclick = e => { e.stopPropagation(); Menu.close(); fn(); }; p.append(b); };
    files.filter(f => !ls.some(l => l.fileId === f.id)).slice(0, 6).forEach(f => item('mapl', f.name, () => this.addLayer(f.id)));
    const add = el(`<button class="mi">${icon('import')}<span>Add a layer file…</span></button>`);
    add.onclick = e => { e.stopPropagation(); Menu.close(); pickFiles(async recs => { for (const r of recs) if (fileKind(r) === 'geo') await this.addLayer(r.id); }, GEO_ACCEPT); };
    p.append(add);
    Menu.show(btn, p, { up: true });
  }
});
const GEO_ACCEPT = '.geojson,.topojson,.kml,.json';
