'use strict';
/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = IS_MAC ? '⌘' : 'Ctrl+';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function isTyping(e) { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }

/* ---------- icons (SF-Symbols-like strokes) ---------- */
const IP = {
  library: 'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM9.5 4v16',
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14',
  pen: 'M4 20l1.2-4.6L15.8 4.8a2.1 2.1 0 0 1 3 3L8.2 18.4 4 20zM13.8 6.8l3 3',
  laser: 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2 1-1.2 1.8v.5M12 17.2v.1',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.6 2.4 3.9 5.4 3.9 9s-1.3 6.6-3.9 9c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3z',
  flat: 'M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20',
  wiki: 'M2.5 6l4.6 12L12 7.5 16.9 18l4.6-12',
  board: 'M4 4.5h16v11H4zM8.5 20l3.5-4.5 3.5 4.5M12 4.5V3',
  pitch: 'M3 5.5h18v13H3zM12 5.5v13M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM3 9.5h2.5v5H3M21 9.5h-2.5v5H21',
  file: 'M7 3h7l5 5v13H7zM14 3v5h5',
  note: 'M5 6h14M5 10.5h10M5 15h14M5 19.5h8',
  web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z',
  mountain: 'M2.5 19.5l6.2-10.5 4.1 6.3 2.4-3.3 6.3 7.5z',
  paint: 'M12 3s6.2 6.6 6.2 11.1a6.2 6.2 0 0 1-12.4 0C5.8 9.6 12 3 12 3z',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 7.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z',
  /* pin kinds (drawn white inside a coloured disc) */
  dot: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  port: 'M12 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM12 7.9V20.5M8 11h8M4.5 13.5a7.5 7 0 0 0 15 0',
  chokepoint: 'M5 3.5c4.5 4.5 4.5 12.5 0 17M19 3.5c-4.5 4.5-4.5 12.5 0 17M12 7v10',
  city: 'M3.5 20.5h17M5.5 20.5v-9l5-3v12M10.5 20.5V4.5l8 4v12M13.5 11h2M13.5 14h2M13.5 17h2',
  battle: 'M5 4l10.5 10.5M19 4L8.5 14.5M13 17l4.5-4.5M6.5 12.5L11 17M16 16l3.5 3.5M8 16l-3.5 3.5',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
  poly: 'M5 8.5L11.5 4l7.5 4.5-2 10.5H7.5zM5 8.5h0',
  cursor: 'M6 3.5l12 7.2-5.3 1.4 3.1 5.6-2.4 1.3-3.1-5.6L6 17.3z', line: 'M5 19L19 5', carrow: 'M5 18.5c2-7 6.5-11 12.5-12.3M13.2 4.4l4.6 1.8-1.9 4.4',
  rect: 'M4.5 6.5h15v11h-15z', ellipse: 'M12 6c4.7 0 8 2.7 8 6s-3.3 6-8 6-8-2.7-8-6 3.3-6 8-6z', sticky: 'M5 4.5h14v9.5l-5 5H5zM14 19v-5h5',
  fill: 'M5 5h14v14H5zM5 12l7-7M5 19L19 5M12 19l7-7', timeline: 'M3 12h18M7 8.5V12M12 12v3.5M17 8.5V12',
  route: 'M6.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.5 18h6.5a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5',
  orbit: 'M20 12a8 8 0 1 1-2.4-5.7M20 4v4.3h-4.3',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.8 7l.9 13h8.6l.9-13',
  undo: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  text: 'M5 7V4.5h14V7M12 4.5v15M9 19.5h6', ruler: 'M3.5 16l12.5-12.5 4.5 4.5-12.5 12.5zM7.5 12l2 2M10.5 9l2 2M13.5 6l2 2',
  eraser: 'M8.5 20H20M4.6 15.4l9.3-9.3a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11.6 18.4H7.6z',
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.7 7-6.5 7-2.6 0-4.1-1.3-5.6-3.6L3.4 14.6a1.5 1.5 0 0 1 2.4-1.8L8 15',
  hl: 'M9.5 14.5L5 19h4l2.5-2.5M9.5 14.5l7.8-7.8 3 3-7.8 7.8zM15.5 8.5l3 3',
  arrow: 'M5 19L19 5M10 5h9v9',
  dash: 'M3.5 12h3.5M10.2 12h3.6M17 12h3.5',
  drawon: 'M3.5 19c3.5 0 4-6.5 8-6.5s4.5-6 8.5-7M16.5 3.5l3.5 2-2 3.5',
  max: 'M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5',
  min: 'M4 14h6v6M20 10h-6V4M10 14l-6.5 6.5M14 10l6.5-6.5',
  close: 'M6 6l12 12M18 6L6 18',
  eye: 'M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeoff: 'M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 4l16 16',
  mapl: 'M3.5 6.5L9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5-5.5 2.5zM9 4v13.5M15 6.5V20',
  layers: 'M12 3.5l9 5-9 5-9-5zM3 13l9 5 9-5',
  caret: 'M7 10l5 5 5-5',
  export: 'M12 15V3.5M8 7.5l4-4 4 4M5 12v7.5h14V12',
  import: 'M12 3.5V15M8 11l4 4 4-4M5 13v6.5h14V13',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
  dup: 'M8.5 8.5h11v11h-11zM5 15.5V4.5h11',
  edit: 'M4 20l1.2-4.6L15.8 4.8a2.1 2.1 0 0 1 3 3L8.2 18.4 4 20z',
  tsmall: 'M4 18l4-10.5L12 18M5.5 14.5h5M15 18l3-7.5 3 7.5M16 15.8h4',
  check: 'M5 12.5l4.5 4.5L19 7', swap: 'M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4',
  play: 'M7 4.5v15l12-7.5z', fly: 'M3.5 18.5c3.5-7 9-10.5 16-11M15.5 4.5l4 3-3 4', cut: 'M4 12h11M11 7l5 5-5 5M19.5 5v14', photo: 'M3.5 5.5h17v13h-17zM3.5 15.5l5-5 4 4 2.5-2.5 5.5 5.5M15.5 9a1.5 1.5 0 1 0 0-.01',
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2',
  minus: 'M5 12h14', pause: 'M8.5 5v14M15.5 5v14', reset: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.3h4.3',
  notes: 'M4.5 5h15v10.5H10l-5.5 4zM8.5 9h7M8.5 12h4.5',
  print: 'M7 9V3.5h10V9M7 17.5H4.5v-8h15v8H17M7 14h10v6.5H7z',
  present: 'M3 4.5h18v11H3zM12 15.5V20M8 20h8M7 8.5h6M7 11.5h4',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  sat: 'M5 13l6 6M3.5 14.5l2-2 6 6-2 2zM13 3.5l7.5 7.5-3 3L10 6.5zM14.5 14.5a3 3 0 0 0 3-3M14.5 18a6.5 6.5 0 0 0 6.5-6.5'
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IP[n] || ''}"/></svg>`;
const LAYOUT_GLYPH = {
  one: '<rect x="3" y="5" width="18" height="14" rx="2.5"/>',
  two: '<rect x="3" y="5" width="8.5" height="14" rx="2.5"/><rect x="12.5" y="5" width="8.5" height="14" rx="2.5"/>',
  focus: '<rect x="3" y="5" width="11.5" height="14" rx="2.5"/><rect x="15.5" y="5" width="5.5" height="14" rx="2"/>',
  three: '<rect x="3" y="5" width="5.4" height="14" rx="2"/><rect x="9.3" y="5" width="5.4" height="14" rx="2"/><rect x="15.6" y="5" width="5.4" height="14" rx="2"/>',
  stack: '<rect x="3" y="5" width="11.5" height="14" rx="2.5"/><rect x="15.5" y="5" width="5.5" height="6.5" rx="2"/><rect x="15.5" y="12.5" width="5.5" height="6.5" rx="2"/>'
};

/* ---------- colours shared by every drawing tool ---------- */
const COLORS = ['#ff453a', '#ffd60a', '#0a84ff', '#30d158', '#bf5af2', '#ffffff', '#1c1c1e'];
const COLOR_NAMES = { '#ff453a': 'Red', '#ffd60a': 'Yellow', '#0a84ff': 'Blue', '#30d158': 'Green', '#bf5af2': 'Purple', '#ffffff': 'White', '#1c1c1e': 'Black' };
function colorMenu(btn, list, after) { Menu.open(btn, list.map(c => ({ id: c, text: COLOR_NAMES[c], dot: c, on: c === App.color })), c => { App.color = c; after?.(); }, { up: true }); }

/* ---------- persistence ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('stage.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('stage.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
/* Appearance of the paper surfaces (Wikipedia, search, note, football pitch): auto follows the system; per device, not per scene */
const Theme = {
  mode: 'auto', mq: matchMedia('(prefers-color-scheme: dark)'),
  dark() { return this.mode === 'dark' || (this.mode === 'auto' && this.mq.matches); },
  init() { const m = store.get('theme', 'auto'); this.mode = ['auto', 'light', 'dark'].includes(m) ? m : 'auto'; this.mq.addEventListener?.('change', () => { if (this.mode === 'auto') this.apply(); }); this.apply(); },
  set(m) { this.mode = m; store.set('theme', m); this.apply(); },
  apply() {
    const d = this.dark() ? 'dark' : 'light'; if (document.documentElement.dataset.paper === d) return; document.documentElement.dataset.paper = d;
    (App.panes || []).forEach(p => { if (p.view?.type === 'board' && p.view.st.bg === 'pitch') { p.view.paintBg(); p.view.draw(); } });
  }
};
/* Files live in this browser's IndexedDB (falls back to memory when blocked) */
const FileDB = (() => {
  let dbp = null; const mem = new Map();
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(res => {
      try {
        const r = indexedDB.open('stage-files', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' });
        r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function run(mode, fn) {
    const db = await open(); if (!db) return undefined;
    return new Promise(res => {
      try {
        const t = db.transaction('files', mode); const req = fn(t.objectStore('files'));
        t.oncomplete = () => res(req && req.result); t.onerror = () => res(undefined); t.onabort = () => res(undefined);
      } catch (e) { res(undefined); }
    });
  }
  return {
    async put(rec) { mem.set(rec.id, rec); await run('readwrite', s => s.put(rec)); },
    async get(id) { if (mem.has(id)) return mem.get(id); const r = await run('readonly', s => s.get(id)); if (r) mem.set(id, r); return r; },
    /* every record, scene thumbnails included */
    async all() { const r = await run('readonly', s => s.getAll()); const m = new Map((r || []).map(x => [x.id, x])); mem.forEach((v, k) => m.set(k, v)); return [...m.values()].sort((a, b) => b.added - a.added); },
    /* the user's own files: thumbnails carry a `thumb` field and are left out */
    async list() { return (await this.all()).filter(x => !x.thumb); },
    /* drop the in-memory copy so the next get() reads IndexedDB (another window may have rewritten it) */
    forget(id) { mem.delete(id); },
    async del(id) { mem.delete(id); await run('readwrite', s => s.delete(id)); }
  };
})();
async function addFiles(fileList) {
  const out = [];
  for (const f of fileList) {
    let type = f.type || guessType(f.name);
    if (/\.json$/i.test(f.name) || f.type === 'application/json') {
      let obj; try { obj = JSON.parse(await f.text()); } catch (e) { toast('That JSON file is not a Stage library'); continue; }
      if (!isGeoJSON(obj)) { importLibrary(obj); continue; }
      type = 'application/geo+json'; /* borders, routes or places: a map layer */
    }
    const rec = { id: 'f' + uid(), name: f.name, type, size: f.size, added: Date.now(), blob: f };
    await FileDB.put(rec); out.push(rec);
  }
  if (out.length) { toast(out.length === 1 ? tx('Added “{0}”', out[0].name) : txn(out.length, 'Added 1 file', 'Added {0} files')); Library.render(); }
  return out;
}
function guessType(n) { const e = (n.split('.').pop() || '').toLowerCase(); return { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', geojson: 'application/geo+json', topojson: 'application/geo+json', kml: 'application/vnd.google-earth.kml+xml', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg' }[e] || ''; }
const isGeoJSON = o => !!o && typeof o === 'object' && !Array.isArray(o) && /^(FeatureCollection|Feature|Topology|GeometryCollection|(Multi)?(Point|LineString|Polygon))$/.test(o.type);
function fileKind(rec) { const t = rec?.type || ''; if (t === 'application/pdf' || /\.pdf$/i.test(rec?.name)) return 'pdf'; if (/geo\+json|kml/.test(t) || /\.(geojson|topojson|kml)$/i.test(rec?.name)) return 'geo'; if (t.startsWith('image/')) return 'image'; if (t.startsWith('video/')) return 'video'; if (t.startsWith('audio/')) return 'audio'; return 'other'; }

/* ---------- toast ---------- */
let toastT;
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }

/* ---------- generic popover menu ---------- */
const Menu = {
  el: null,
  open(anchor, items, onPick, opts = {}) {
    this.close();
    const m = el('<div class="menu glass" role="menu"></div>');
    items.forEach(it => {
      if (it === '-') { m.append(el('<hr>')); return; }
      if (it.label && !it.id) { m.append(el(`<div class="lbl">${esc(it.label)}</div>`)); return; }
      const b = el(`<button class="mi${it.on ? ' sel' : ''}" role="menuitem">${it.dot ? `<i class="mdot" style="background:${it.dot}"></i>` : ''}${it.icon ? icon(it.icon) : ''}<span>${esc(it.text)}</span>${it.k ? `<span class="k">${esc(it.k)}</span>` : ''}</button>`);
      b.onclick = e => { e.stopPropagation(); this.close(); onPick(it.id, it); };
      m.append(b);
    });
    this.show(anchor, m, opts);
  },
  /* any node as a popover (closes like a menu: outside click, Esc via close()) */
  show(anchor, m, opts = {}) {
    this.close(); document.body.append(m); this.el = m;
    const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
    let x = r.left, y = opts.up || r.bottom + mh + 8 > innerHeight ? r.top - mh - 8 : r.bottom + 8;
    x = clamp(x, 8, innerWidth - mw - 8); y = clamp(y, 8, innerHeight - mh - 8);
    m.style.left = x + 'px'; m.style.top = y + 'px';
    setTimeout(() => { if (this.el !== m) return; this._off = e => { if (!m.contains(e.target)) this.close(); }; document.addEventListener('pointerdown', this._off, true); });
  },
  close() { if (this.el) { this.el.remove(); this.el = null; document.removeEventListener('pointerdown', this._off, true); } }
};

/* ---------- network helpers ---------- */
async function getJSON(url, ms = 9000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const NET = { ok: true };
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
