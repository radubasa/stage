(() => {
/* 00-core.js */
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

/* 05-i18n.js */
/* ---------- interface language ----------
   English is the source text and the dictionary key. In Romanian a MutationObserver translates every text node and
   title / aria-label / placeholder that matches a key exactly, as it reaches the page, so most code just writes English.
   Text with values in it goes through tx('Moved “{0}” to position {1}', name, n). Outside text (articles, results, names,
   notes) sits under translate="no" or in an editable field and is never touched. Switching the language reloads the page. */
const UI_LANGS = [['en', 'English'], ['ro', 'Română']];
const I18n = {
  lang: 'en', dict: null, obs: null,
  init() {
    const l = store.get('ui', 'en'); this.lang = UI_LANGS.some(x => x[0] === l) ? l : 'en';
    this.dict = this.lang === 'ro' ? STR_RO : null;
    document.documentElement.lang = this.lang;
    addEventListener('storage', e => { if (e.key === 'stage.ui') location.reload(); }); /* the other window (stage / presenter) follows */
    if (!this.dict) return;
    this.walk(document.body);
    this.obs = new MutationObserver(recs => { this.apply(recs); this.obs.takeRecords(); /* drop the records our own writes made */ });
    this.obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
  },
  set(l) { if (l === this.lang) return; store.set('ui', l); if (!IS_PRESENTER) try { liveNow(); } catch (e) { } location.reload(); },
  /* the translation of one English string, or null. Ctrl+ is looked up as ⌘; a trailing shortcut like " (S)" is kept */
  look(s) {
    const d = this.dict; if (!d || !s) return null;
    const k = s.replace(/Ctrl\+/g, '⌘'); let r = d[k];
    if (r == null) { const m = k.match(/^(.+?)( \([^()]{1,12}\))$/); if (m && d[m[1]] != null) r = d[m[1]] + (d[m[2].trim()] != null ? ' ' + d[m[2].trim()] : m[2]); }
    if (r == null) { const m = k.match(/^(.+?)(…|:)$/); if (m && d[m[1]] != null) r = d[m[1]] + m[2]; }
    return r == null ? null : MOD === '⌘' ? r : r.replace(/⌘/g, MOD);
  },
  skip(n) { const e = n.nodeType === 1 ? n : n.parentElement; return !e || !!e.closest('[translate=no],[contenteditable=true],textarea,script,style'); },
  text(n) { const v = n.data, s = v.trim(); if (!s || !/[A-Za-z]/.test(s)) return; const r = this.look(s); if (r != null && r !== s) n.data = v.replace(s, r); },
  attr(e, a) { const v = e.getAttribute(a); if (!v) return; const r = this.look(v.trim()); if (r != null && r !== v) e.setAttribute(a, r); },
  attrs(e) { if (e.hasAttribute('data-i18n')) { const k = e.innerHTML.replace(/\s+/g, ' ').trim(), r = this.dict[k]; if (r) e.innerHTML = r; } for (const a of ['title', 'aria-label', 'placeholder']) if (e.hasAttribute(a)) this.attr(e, a); },
  walk(root) {
    if (root.nodeType === 3) { if (!this.skip(root)) this.text(root); return; }
    if (root.nodeType !== 1 || this.skip(root)) return;
    const w = document.createTreeWalker(root, 5, { acceptNode: n => n.nodeType === 1 && (n.getAttribute('translate') === 'no' || n.isContentEditable || /^(TEXTAREA|SCRIPT|STYLE)$/.test(n.tagName)) ? 2 : 1 });
    this.attrs(root);
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? this.text(n) : this.attrs(n);
  },
  apply(recs) {
    for (const r of recs) {
      if (r.type === 'childList') r.addedNodes.forEach(n => this.walk(n));
      else if (r.type === 'characterData') { if (!this.skip(r.target)) this.text(r.target); }
      else if (!this.skip(r.target)) this.attr(r.target, r.attributeName);
    }
  }
};
/* English text with {0} {1}… slots, in the interface language */
function tx(s, ...a) { const r = (I18n.look(s) ?? s).replace(/⌘/g, MOD); return a.length ? r.replace(/\{(\d)\}/g, (m, i) => a[i] ?? '') : r; }
/* count + noun: txn(n, '1 scene', '{0} scenes'); Romanian puts "de" before the noun from 20 on (20 de scene) */
function txn(n, one, many) { if (n === 1) return tx(one, n); const r = tx(many, n); return I18n.lang === 'ro' && (n % 100 >= 20 || (n >= 100 && n % 100 === 0)) ? r.replace(n + ' ', n + ' de ') : r; }

/* 06-strings-ro.js */
/* Romanian interface text: English source → Romanian. Keys must match the English exactly (05-i18n.js).
   A trailing shortcut like " (S)", "…" or ":" is handled by the lookup, so "Pen" covers "Pen (P)" as well.
   {0} {1} are values filled in by tx(); ⌘ becomes Ctrl+ on Windows. */
const STR_RO = {
  /* shortcuts in brackets */
  '(esc)': '(esc)', '(⌘K or /)': '(⌘K sau /)', '(Delete)': '(Delete)',

  /* dock */
  'Controls': 'Comenzi', 'Library': 'Bibliotecă', 'Previous scene': 'Scena anterioară', 'Next scene': 'Scena următoare',
  'Save this view as a scene': 'Salvează această vedere ca scenă', 'Save scene': 'Salvează scena',
  'Speaker notes for this scene': 'Notițele vorbitorului pentru această scenă', 'Speaker notes': 'Notițele vorbitorului',
  'Presenter view in a second window': 'Vederea prezentatorului într-o a doua fereastră', 'Presenter view': 'Vederea prezentatorului',
  'Layout': 'Aranjare', 'Draw over anything': 'Desenează peste orice', 'Draw': 'Desen', 'Laser pointer': 'Indicator laser', 'Laser': 'Laser',
  'Search places, Wikipedia, topics': 'Caută locuri, Wikipedia, subiecte', 'Search': 'Caută', 'Full screen': 'Ecran complet',
  'Shortcuts': 'Scurtături', 'Help': 'Ajutor', 'Free stage': 'Mod liber', 'No topic open': 'Niciun subiect deschis',
  '{0} of {1}': '{0} din {1}', '1 scene': '1 scenă', '{0} scenes': '{0} scene', 'not on a scene': 'nu e pe o scenă', 'on scene {0}': 'pe scena {0}',
  'Full layout': 'Aranjare completă', 'Halves layout': 'Aranjare în jumătăți', 'Focus layout': 'Aranjare cu accent', 'Thirds layout': 'Aranjare în treimi', 'Big + two layout': 'Aranjare mare + două',
  'Full': 'Complet', 'Halves': 'Jumătăți', 'Focus': 'Accent', 'Thirds': 'Treimi', 'Big + two': 'Mare + două',

  /* overview, notes editor, palette, help */
  'All scenes': 'Toate scenele', 'Close': 'Închide', 'Close the overview': 'Închide privirea de ansamblu', 'choose': 'alege', 'go to the scene': 'mergi la scenă',
  'or': 'sau', 'close': 'închide', 'open': 'deschide', 'search the web': 'caută pe web', 'Close notes': 'Închide notițele', 'Notes for this scene': 'Notițe pentru această scenă',
  'Only you see these, in the presenter view (<kbd>⇧P</kbd>). Saved with the scene and in exports.': 'Doar tu le vezi, în vederea prezentatorului (<kbd>⇧P</kbd>). Se salvează cu scena și în exporturi.',
  'Notes': 'Notițe', 'saved with the scene': 'salvate cu scena', 'No scene open': 'Nicio scenă deschisă',
  'Search a place, an article, the web, a topic': 'Caută un loc, un articol, pe web, un subiect',
  'Stage': 'Stage', 'Everything is one search away. Build a view, save it as a scene, then step through scenes while you talk.': 'Totul e la o căutare distanță. Construiește o vedere, salveaz-o ca scenă, apoi treci prin scene în timp ce vorbești.',
  'Search places, articles, the web, topics': 'Caută locuri, articole, pe web, subiecte', 'Next / previous scene': 'Scena următoare / anterioară',
  'Layouts: full, halves, focus, thirds, big + two': 'Aranjări: complet, jumătăți, accent, treimi, mare + două', 'Full-screen the selected pane': 'Panoul selectat pe tot ecranul',
  'Draw over anything / laser pointer': 'Desenează peste orice / indicator laser', 'Clear drawings over the stage': 'Șterge desenele de pe ecran',
  'Save view as a new scene / update it': 'Salvează vederea ca scenă nouă / actualizeaz-o', 'Library: topics, scenes, files': 'Bibliotecă: subiecte, scene, fișiere',
  'All scenes at a glance: jump to any': 'Toate scenele dintr-o privire: sari la oricare', 'Library: move the selected scene': 'Bibliotecă: mută scena selectată',
  'Presenter view: notes, next scene, timer': 'Vederea prezentatorului: notițe, scena următoare, cronometru', 'Presenter window: edit notes / pause timer': 'Fereastra prezentatorului: editează notițele / oprește cronometrul',
  'Globe or flat map / spin the globe': 'Glob sau hartă plană / rotește globul', 'Map pin: kind, size, show from zoom': 'Pin pe hartă: tip, mărime, vizibil de la zoom',
  'right-click': 'clic dreapta', 'hold': 'ține apăsat', 'Whiteboard: select, pen, highlighter': 'Tablă: selectare, stilou, marker',
  'Whiteboard: arrow, rectangle, circle': 'Tablă: săgeată, dreptunghi, cerc', 'Whiteboard: text, sticky note, eraser': 'Tablă: text, bilețel, radieră',
  'Delete selected item / undo': 'Șterge elementul selectat / anulează', 'Close anything / stop drawing': 'Închide orice / oprește desenul',
  'Drop PDFs, images or videos onto any pane; pictures dropped or pasted onto a whiteboard become part of it. A clicker’s page keys flip PDF pages, then move to the next scene. Controls fade away when you stop moving the mouse.': 'Trage PDF-uri, imagini sau videoclipuri pe orice panou; imaginile trase sau lipite pe o tablă devin parte din ea. Tastele de pagină ale unui clicker întorc paginile PDF, apoi trec la scena următoare. Comenzile dispar când nu mai miști mouse-ul.',
  'Got it': 'Am înțeles', 'Dismiss': 'Închide',

  /* panes and layout */
  'Choose': 'Alege', 'Map': 'Hartă', 'Wikipedia': 'Wikipedia', 'Whiteboard': 'Tablă', 'Football pitch': 'Teren de fotbal', 'Note': 'Notiță', 'File': 'Fișier',
  'Web page': 'Pagină web', 'Web search': 'Căutare pe web', 'Back to the layout': 'Înapoi la aranjare', 'Full screen this pane': 'Acest panou pe tot ecranul',
  'What should this pane show?': 'Ce să arate acest panou?', 'Or press': 'Sau apasă', 'and search a place or an article': 'și caută un loc sau un articol',
  'Change what this pane shows': 'Schimbă ce arată acest panou', 'Show in this pane': 'Arată în acest panou', 'Swap with the pane before': 'Schimbă cu panoul dinainte',
  'Swap with the pane after': 'Schimbă cu panoul de după', 'Clear this pane': 'Golește acest panou',

  /* map */
  'Atlas': 'Atlas', 'Night': 'Noapte', 'Satellite': 'Satelit', 'Streets': 'Străzi', 'Globe': 'Glob', 'Dot': 'Punct', 'Port': 'Port', 'Choke point': 'Strâmtoare',
  'City': 'Oraș', 'Battle': 'Bătălie', 'Star': 'Stea', 'The map could not load': 'Harta nu s-a putut încărca', 'It needs an internet connection.': 'Are nevoie de conexiune la internet.',
  'The map could not start': 'Harta nu a putut porni', 'This browser may have WebGL switched off.': 'Este posibil ca WebGL să fie oprit în acest browser.',
  'Pin': 'Pin', 'Normal size': 'Mărime normală', 'Large': 'Mare', 'Show': 'Arată', 'At every zoom': 'La orice zoom', 'From zoom {0}': 'De la zoom {0}', 'From zoom {0} (now)': 'De la zoom {0} (acum)',
  'Edit label': 'Editează eticheta', 'Delete pin': 'Șterge pinul', 'Nothing to undo': 'Nimic de anulat', 'Loading facts': 'Se încarcă datele',
  'Open in Wikipedia': 'Deschide în Wikipedia', 'Capital': 'Capitala', 'Population': 'Populație', 'Area': 'Suprafață', 'GDP': 'PIB', 'Head of state': 'Șeful statului',
  'No facts found for this place.': 'Nu s-au găsit date pentru acest loc.', 'Facts need an internet connection.': 'Datele au nevoie de conexiune la internet.',
  'Country facts': 'Date despre țară', 'Open the article in a Wikipedia panel': 'Deschide articolul într-un panou Wikipedia', 'Close (Esc)': 'Închide (Esc)',
  'Switch units (km / nautical miles)': 'Schimbă unitatea (km / mile marine)', 'Keep as a route with its distance': 'Păstrează ca rută, cu distanța', 'Keep': 'Păstrează',
  'Kept as a route': 'Păstrată ca rută', 'Area added': 'Zonă adăugată', 'Route added': 'Rută adăugată',
  'Click to add points · double-click or Enter to finish': 'Clic pentru a adăuga puncte · dublu clic sau Enter pentru a termina',
  'Click to drop a pin · double-click a label to edit': 'Clic pentru a pune un pin · dublu clic pe o etichetă pentru a o edita',
  'Click countries to colour them': 'Clic pe țări pentru a le colora', 'Click to write on the map · Enter to finish · drag to move': 'Clic pentru a scrie pe hartă · Enter pentru a termina · trage pentru a muta',
  'Click points to measure · Esc clears': 'Clic pe puncte pentru a măsura · Esc golește', 'Click around an area · double-click or Enter to close it': 'Clic în jurul unei zone · dublu clic sau Enter pentru a o închide',
  'Satellite and street maps need internet': 'Hărțile din satelit și cele cu străzi au nevoie de internet',
  'Clear coloured countries': 'Șterge culorile țărilor', 'Clear pins': 'Șterge pinii', 'Clear routes': 'Șterge rutele', 'Clear text': 'Șterge textele',
  'Clear drawn areas': 'Șterge zonele desenate', 'Clear highlighted area': 'Șterge zona evidențiată', 'Clear everything': 'Șterge tot', '(needs internet)': '(are nevoie de internet)',
  'Draw a route': 'Desenează o rută', 'Dashed route': 'Rută punctată', 'Clear': 'Șterge', 'Colour': 'Culoare', 'Hide labels': 'Ascunde etichetele', 'Show labels': 'Arată etichetele',
  'Switch to a flat map': 'Treci la harta plană', 'Switch to the globe': 'Treci la glob', 'Routes draw themselves when this scene opens': 'Rutele se desenează singure când se deschide scena',
  'Routes appear at once': 'Rutele apar imediat', '3D terrain': 'Relief 3D', 'Colour countries': 'Colorează țări', 'Drop pins': 'Pune pini', 'Draw an area': 'Desenează o zonă',
  'Write on the map': 'Scrie pe hartă', 'Measure distance': 'Măsoară distanța', 'Arrows on new routes': 'Săgeți pe rutele noi',
  'Route': 'Rută', 'Follow route': 'Urmărește ruta', 'Map route: follow it, dashed, arrows, delete': 'Rută pe hartă: urmărește, punctată, săgeți, ștergere', 'Dashed': 'Punctată', 'Arrows': 'Săgeți', 'Delete route': 'Șterge ruta', 'Following the route · Esc to stop': 'Urmărește ruta · Esc pentru oprire',
  'Draw on entry: routes draw themselves when the scene opens': 'Desenare la intrare: rutele se desenează singure când se deschide scena',
  'Spin slowly': 'Rotește încet', 'Find a place': 'Găsește un loc', 'Undo': 'Anulează', 'Map style': 'Stilul hărții',

  /* colours */
  'Red': 'Roșu', 'Yellow': 'Galben', 'Blue': 'Albastru', 'Green': 'Verde', 'Purple': 'Mov', 'White': 'Alb', 'Black': 'Negru',

  /* Wikipedia */
  'Back': 'Înapoi', 'Search Wikipedia': 'Caută în Wikipedia', 'Smaller text': 'Text mai mic', 'Bigger text': 'Text mai mare', 'Language': 'Limba',
  'Show this place on the map': 'Arată acest loc pe hartă', 'Open on wikipedia.org': 'Deschide pe wikipedia.org',
  'Type an article name below, or press ⌘K.': 'Scrie numele unui articol mai jos sau apasă ⌘K.', 'No article called “{0}”': 'Niciun articol numit „{0}”',
  'Try another spelling, or search below.': 'Încearcă altă scriere sau caută mai jos.', 'Wikipedia is out of reach': 'Wikipedia nu poate fi accesată',
  'No version of this article in that language': 'Articolul nu există în acea limbă', 'This article has no location': 'Acest articol nu are o locație',

  /* whiteboard */
  'White board': 'Tablă albă', 'Dotted': 'Cu puncte', 'Grid paper': 'Hârtie cu pătrățele', 'Lined paper': 'Hârtie liniată', 'World map': 'Harta lumii', 'Timeline': 'Cronologie',
  'Chalkboard': 'Tablă de cretă', 'Dark board': 'Tablă întunecată', 'Line': 'Linie', 'Straight arrow': 'Săgeată dreaptă', 'Curved arrow (follows your hand)': 'Săgeată curbă (urmează mâna)',
  'Rectangle': 'Dreptunghi', 'Circle / ellipse': 'Cerc / elipsă', 'Blue team': 'Echipa albastră', 'Red team': 'Echipa roșie', 'Both teams': 'Ambele echipe',
  'Blue only': 'Doar albaștrii', 'Red only': 'Doar roșii', 'No players': 'Fără jucători', 'Reset positions and ball': 'Repune jucătorii și mingea',
  'Cleared · ⌘Z to undo': 'Șters · ⌘Z pentru a anula', 'Board': 'Tablă', 'Delete the selected item': 'Șterge elementul selectat', 'World sketch': 'Schiță a lumii',
  'Teams': 'Echipe', 'Background': 'Fundal', 'Select and move': 'Selectează și mută', 'Pen': 'Stilou', 'Highlighter': 'Marker',
  'Shapes: line, arrows, rectangle, circle': 'Forme: linie, săgeți, dreptunghi, cerc', 'Text': 'Text', 'Sticky note': 'Bilețel', 'Eraser': 'Radieră',
  'Thickness': 'Grosime', 'Dashed lines': 'Linii punctate', 'Filled shapes': 'Forme pline', 'Insert a picture': 'Inserează o imagine', 'Clear the board': 'Șterge tabla',

  /* file */
  'That file is not in this browser’s library. Add it again below.': 'Fișierul nu e în biblioteca acestui browser. Adaugă-l din nou mai jos.',
  'Opening': 'Se deschide', 'This PDF could not be opened': 'PDF-ul nu a putut fi deschis', 'The file may be damaged or protected.': 'Fișierul poate fi deteriorat sau protejat.',
  '“{0}” can’t be shown here': '„{0}” nu poate fi afișat aici',
  'For PowerPoint or Keynote, export the deck as a PDF (File → Export → PDF) and drop that in instead. Each slide becomes a page you can flip with the arrow keys.': 'Pentru PowerPoint sau Keynote, exportă prezentarea ca PDF (Fișier → Export → PDF) și trage PDF-ul aici. Fiecare diapozitiv devine o pagină pe care o întorci cu săgețile.',
  'Drop a PDF, image or video here': 'Trage aici un PDF, o imagine sau un videoclip', 'Choose a file': 'Alege un fișier', 'From your library': 'Din biblioteca ta', 'Other file': 'Alt fișier',
  'Slides work best as a PDF. Files stay in this browser’s library.': 'Diapozitivele merg cel mai bine ca PDF. Fișierele rămân în biblioteca acestui browser.',
  'Previous page': 'Pagina anterioară', 'Next page': 'Pagina următoare',
  /* map layers from files (24-geo.js) */
  'Map layers from files': 'Straturi de hartă din fișiere', '{0} BC': '{0} î.Hr.', 'Previous date ([)': 'Data anterioară ([)', 'Next date (])': 'Data următoare (])', 'Previous date': 'Data anterioară', 'Next date': 'Data următoare', 'Year': 'Anul', 'Map layers with dates: previous / next date': 'Straturi cu date: data anterioară / următoare', 'Map layers': 'Straturi de hartă', 'Show layer': 'Arată stratul', 'Hide layer': 'Ascunde stratul',
  'Layer colour': 'Culoarea stratului', 'Show the whole layer': 'Arată tot stratul', 'Fill opacity': 'Opacitatea umplerii', 'Remove from this map': 'Scoate de pe această hartă',
  'Missing file': 'Fișier lipsă', 'That file is not in this browser’s library': 'Fișierul nu este în biblioteca acestui browser',
  'Show borders, routes or places from a GeoJSON, TopoJSON or KML file.': 'Arată granițe, rute sau locuri dintr-un fișier GeoJSON, TopoJSON sau KML.',
  'Add a layer file': 'Adaugă un fișier cu un strat', 'That file has no map shapes Stage can read': 'Fișierul nu are forme de hartă pe care Stage le poate citi',
  'Added “{0}” to the map': 'Am adăugat „{0}” pe hartă', '“{0}” is a map layer': '„{0}” este un strat de hartă',
  'Borders, routes and places from this file are drawn on a map panel.': 'Granițele, rutele și locurile din acest fișier se desenează pe un panou cu hartă.', 'Show on a map': 'Arată pe o hartă',

  /* note and web page */
  'Double-click to write': 'Dublu clic pentru a scrie', 'Done': 'Gata', 'Edit': 'Editează', 'Forward': 'Înainte', 'Reload': 'Reîncarcă', 'Note text': 'Textul notiței',
  'If it stays blank, the site blocks embedding. Use the link button.': 'Dacă rămâne gol, site-ul nu permite afișarea în alte pagini. Folosește butonul de link.',
  'Show a web page': 'Arată o pagină web', 'Paste a link: YouTube, a news page, a map': 'Lipește un link: YouTube, o pagină de știri, o hartă', 'Web address': 'Adresă web',
  'Open in your browser': 'Deschide în browser', 'Paste a link below. YouTube and Vimeo links play right here.': 'Lipește un link mai jos. Linkurile YouTube și Vimeo rulează chiar aici.',
  'Some sites refuse to be shown inside other pages; the link button opens those in your browser, and the Windows app shows them all.': 'Unele site-uri refuză să fie afișate în alte pagini; butonul de link le deschide în browser, iar aplicația pentru Windows le arată pe toate.',

  /* web search */
  'Search the web': 'Caută pe web', 'Search: {0}': 'Căutare: {0}', 'All results on DuckDuckGo': 'Toate rezultatele pe DuckDuckGo', 'Pictures': 'Imagini', 'Places': 'Locuri',
  'Articles': 'Articole', 'Back to results': 'Înapoi la rezultate', 'Source': 'Sursa', 'Open DuckDuckGo in your browser': 'Deschide DuckDuckGo în browser',
  'Nothing found here. Try the DuckDuckGo button for the full web.': 'Nu s-a găsit nimic aici. Încearcă butonul DuckDuckGo pentru tot webul.',

  /* topics, scenes, library */
  'New topic': 'Subiect nou', 'Imported topic': 'Subiect importat', 'Could not save: this browser blocks storage here': 'Nu s-a putut salva: browserul blochează stocarea aici',
  'Updated scene {0}': 'Scena {0} a fost actualizată', 'Saved as scene {0} of “{1}”': 'Salvată ca scena {0} din „{1}”',
  'Open a topic in the Library (B), or press S to save this view as a scene': 'Deschide un subiect din Bibliotecă (B) sau apasă S pentru a salva vederea ca scenă',
  'This is the first scene': 'Aceasta este prima scenă', 'That was the last scene': 'Aceasta a fost ultima scenă', 'No topics found in that file': 'Fișierul nu conține subiecte',
  'Imported 1 topic': 'Am importat 1 subiect', 'Imported {0} topics': 'Am importat {0} subiecte',
  'Copied your topics as text; file downloads work in the downloaded Stage.html': 'Subiectele au fost copiate ca text; descărcarea fișierelor merge în Stage.html descărcat',
  'Export works in the downloaded Stage.html': 'Exportul merge în Stage.html descărcat', 'Saved a backup file of your topics': 'Am salvat o copie de rezervă a subiectelor',
  'Copied your topics as text': 'Subiectele au fost copiate ca text', 'Export is blocked here': 'Exportul este blocat aici', 'Installing Stage': 'Se instalează Stage', 'Stage is installed': 'Stage este instalat',
  'Save as a new scene': 'Salvează ca scenă nouă', 'Update scene': 'Actualizează scena', 'Update scene {0}': 'Actualizează scena {0}',
  'Full screen is not allowed here; try your browser’s own full-screen key': 'Ecranul complet nu e permis aici; încearcă tasta de ecran complet a browserului', 'Full screen is not allowed here': 'Ecranul complet nu e permis aici',
  'scene {0}': 'scena {0}', 'Layout: {0}': 'Aranjare: {0}', 'Key {0}': 'Tasta {0}', 'Opens in a free or selected pane': 'Se deschide într-un panou liber sau selectat',
  'New map': 'Hartă nouă', 'New wikipedia': 'Wikipedia nouă', 'New web search': 'Căutare nouă pe web', 'New whiteboard': 'Tablă nouă', 'New football pitch': 'Teren de fotbal nou',
  'New note': 'Notiță nouă', 'New file': 'Fișier nou', 'New web page': 'Pagină web nouă',
  'Satellite view': 'Vedere din satelit', 'Atlas view': 'Vedere atlas', 'Key C': 'Tasta C', 'Key S': 'Tasta S', 'Shift N': 'Shift N', 'Scene overview': 'Privire de ansamblu',
  'Shift O · every scene of this topic, jump to any': 'Shift O · toate scenele subiectului, sari la oricare', 'Shift P · notes, next scene and a timer in a second window': 'Shift P · notițe, scena următoare și cronometru într-o a doua fereastră',
  'Add files to the library': 'Adaugă fișiere în bibliotecă', 'PDF, images, video': 'PDF, imagini, video', 'Keyboard shortcuts': 'Scurtături de tastatură', 'Key ?': 'Tasta ?',
  'Topics': 'Subiecte', 'Actions': 'Acțiuni', 'Web': 'Web', 'Link': 'Link', 'Open this link': 'Deschide acest link', 'Searching places and Wikipedia': 'Se caută locuri și în Wikipedia',
  'Search the web for “{0}”': 'Caută pe web „{0}”', 'DuckDuckGo, inside a pane · Shift+Enter': 'DuckDuckGo, într-un panou · Shift+Enter', 'Articles, pictures and DuckDuckGo · Shift+Enter': 'Articole, imagini și DuckDuckGo · Shift+Enter',
  'Article': 'Articol', 'Delete': 'Șterge', 'Delete?': 'Ștergi?', 'Rename': 'Redenumește', 'Duplicate': 'Duplică', 'Duplicate scene': 'Duplică scena', 'sample': 'exemplu',
  'No topics yet. A topic is a list of scenes you step through.': 'Niciun subiect încă. Un subiect e o listă de scene prin care treci pe rând.',
  'The sample topics show what scenes can do. Edit or delete them freely.': 'Subiectele exemplu arată ce pot face scenele. Editează-le sau șterge-le liniștit.',
  'Scenes in “{0}”': 'Scenele din „{0}”', 'Scenes': 'Scenele', 'Scene name': 'Numele scenei',
  'Scene {0}: {1}, current. Alt and arrow keys move it': 'Scena {0}: {1}, cea curentă. Alt și săgețile o mută', 'Scene {0}: {1}. Alt and arrow keys move it': 'Scena {0}: {1}. Alt și săgețile o mută',
  'Tap a scene to show it and its buttons. Touch and hold, then drag, to reorder.': 'Atinge o scenă pentru a o arăta, cu butoanele ei. Ține apăsat, apoi trage, pentru a reordona.',
  'Drag scenes to reorder them, or use Alt and the arrow keys.': 'Trage scenele pentru a le reordona sau folosește Alt și săgețile.',
  'Arrange the stage, then save it as a scene.': 'Aranjează panourile, apoi salvează vederea ca scenă.', 'Save view as scene': 'Salvează vederea ca scenă',
  'Files': 'Fișiere', 'Add files': 'Adaugă fișiere', 'Drop PDFs, images or videos anywhere on the stage. They are kept in this browser.': 'Trage PDF-uri, imagini sau videoclipuri oriunde pe ecran. Se păstrează în acest browser.',
  'Appearance': 'Aspect', 'Light or dark Wikipedia, search, notes and football pitch': 'Wikipedia, căutare, notițe și teren de fotbal luminoase sau întunecate',
  'Automatic (follows the system)': 'Automat (după sistem)', 'Light': 'Luminos', 'Dark': 'Întunecat', 'Wikipedia, search results, notes and the football pitch.': 'Wikipedia, rezultatele căutării, notițele și terenul de fotbal.',
  'Language of the controls': 'Limba comenzilor', 'Menus, buttons and messages. Stage restarts to switch.': 'Meniuri, butoane și mesaje. Stage repornește pentru schimbare.',
  'Wikipedia language': 'Limba Wikipedia', 'New Wikipedia panes and search use {0}': 'Panourile Wikipedia noi și căutarea folosesc {0}', 'App': 'Aplicație',
  'You are using the Stage app for Windows. Web pages and DuckDuckGo open inside panes.': 'Folosești aplicația Stage pentru Windows. Paginile web și DuckDuckGo se deschid în panouri.',
  'Install Stage as an app': 'Instalează Stage ca aplicație', 'Adds Stage to your Start menu or home screen, in its own window.': 'Adaugă Stage în meniul Start sau pe ecranul principal, în fereastra lui.',
  'Stage is installed as an app on this device.': 'Stage este instalat ca aplicație pe acest dispozitiv.',
  'To install: in Edge or Chrome use the install icon in the address bar; on iPhone use Share → Add to Home Screen.': 'Pentru instalare: în Edge sau Chrome folosește pictograma de instalare din bara de adrese; pe iPhone folosește Partajează → Adaugă pe ecranul principal.',
  'Backup and sharing': 'Copii de rezervă și partajare', 'Export topics': 'Exportă subiectele', 'Import': 'Importă',
  'Topics are saved in this browser automatically. Export makes a .json file you can keep, edit or open on another computer; files are not inside it.': 'Subiectele se salvează automat în acest browser. Exportul face un fișier .json pe care îl poți păstra, edita sau deschide pe alt calculator; fișierele nu sunt incluse.',
  'That file is not a Stage export': 'Fișierul nu este un export Stage', 'That JSON file is not a Stage library': 'Fișierul JSON nu este o bibliotecă Stage',
  'Added “{0}”': 'Am adăugat „{0}”', 'Added 1 file': 'Am adăugat 1 fișier', 'Added {0} files': 'Am adăugat {0} fișiere',
  'Moved “{0}” to position {1}': 'Am mutat „{0}” pe poziția {1}', 'Duplicated as scene {0}': 'Duplicată ca scena {0}', 'Open a topic with scenes first (B)': 'Deschide mai întâi un subiect cu scene (B)',
  'Draw anywhere · C clears · Esc stops': 'Desenează oriunde · C șterge · Esc oprește', 'Laser on · hold the button to leave a short trail · Esc stops': 'Laser pornit · ține apăsat ca să lași o urmă scurtă · Esc oprește',
  'Drawings cleared': 'Desenele au fost șterse',
  'Welcome. Tap › in the bar below to step through the sample topic': 'Bun venit. Atinge › în bara de jos ca să treci prin subiectul exemplu',
  'Welcome. Press → to step through the sample, ⌘K to search, ? for shortcuts': 'Bun venit. Apasă → ca să treci prin exemplu, ⌘K pentru căutare, ? pentru scurtături',
  'This preview can’t reach the internet. Open the full app at': 'Această previzualizare nu are acces la internet. Deschide aplicația completă la',
  'Can’t reach the internet right now: satellite, street maps, search and Wikipedia are off until it’s back.': 'Nu există acces la internet acum: satelitul, hărțile cu străzi, căutarea și Wikipedia sunt oprite până revine.',
  'No internet connection: maps, search and Wikipedia need one.': 'Nu există conexiune la internet: hărțile, căutarea și Wikipedia au nevoie de ea.',

  /* presenter */
  'What to say on this scene. Shown large in the presenter view.': 'Ce spui la această scenă. Apare mare în vederea prezentatorului.',
  'Notes belong to a scene. Save this view as a scene (S) first.': 'Notițele țin de o scenă. Salvează mai întâi vederea ca scenă (S).',
  'The presenter view needs a newer browser': 'Vederea prezentatorului are nevoie de un browser mai nou', 'Allow pop-ups for this site to open the presenter view': 'Permite ferestrele pop-up pentru acest site ca să deschizi vederea prezentatorului',
  'Presenter view opened. Drag it to your laptop screen': 'Vederea prezentatorului s-a deschis. Trage-o pe ecranul laptopului', 'Stage · Presenter': 'Stage · Prezentator',
  'Previous': 'Anterioara', 'Next': 'Următoarea', 'The stage is not open. Open Stage in another window': 'Stage nu e deschis. Deschide Stage în altă fereastră',
  'Notes belong to a scene. Open a scene on the stage first': 'Notițele țin de o scenă. Deschide mai întâi o scenă în Stage', 'Done editing': 'Gata cu editarea', 'Edit the notes': 'Editează notițele',
  'Smaller notes': 'Notițe mai mici', 'Bigger notes': 'Notițe mai mari', 'Open a topic on the stage to give it a target time': 'Deschide un subiect în Stage ca să-i dai o durată țintă',
  'Target': 'Țintă', 'Over the target time': 'Peste durata țintă', 'Elapsed time · {0} min left of {1}': 'Timp scurs · mai sunt {0} min din {1}', 'Elapsed time': 'Timp scurs',
  'Pause the timer': 'Oprește cronometrul', 'Start the timer': 'Pornește cronometrul', 'Reset the timer': 'Resetează cronometrul', 'Waiting for Stage': 'Se așteaptă Stage',
  'Open Stage in another window': 'Deschide Stage în altă fereastră', 'This window follows the stage: it shows the scene, your notes and what comes next.': 'Această fereastră urmărește Stage: arată scena, notițele tale și ce urmează.',
  'Toggle attribution': 'Arată sau ascunde sursele', 'Not on a scene': 'Nu e pe o scenă', 'No notes for this scene. Press E to write them here, or ⇧N on the stage.': 'Nicio notiță pentru această scenă. Apasă E ca să le scrii aici sau ⇧N în Stage.',
  'Open a topic in the Library (B) on the stage.': 'Deschide un subiect din Bibliotecă (B) în Stage.', 'End of the topic': 'Sfârșitul subiectului',
  'Connection to the stage': 'Legătura cu Stage', 'Target duration of this topic': 'Durata țintă a subiectului', 'Target duration': 'Durata țintă',
  'Target in minutes (0 = none). Enter to keep, Esc to cancel': 'Ținta în minute (0 = fără). Enter păstrează, Esc anulează', 'Target in minutes': 'Ținta în minute',
  'Scene': 'Scenă', '# A clear title\n- One idea per line\n- **Bold** what matters\n- ==Highlight== the punchline': '# Un titlu clar\n- O idee pe rând\n- **Îngroașă** ce contează\n- ==Evidențiază== ideea principală',
  'This scene': 'Această scenă', 'Scene {0}: {1}': 'Scena {0}: {1}', 'Scene {0}: {1}, current': 'Scena {0}: {1}, cea curentă', 'Scene {0} of {1}': 'Scena {0} din {1}',
  'Flight: slow': 'Zbor: lent', 'Flight: normal': 'Zbor: normal', 'Flight: cut': 'Zbor: salt direct', 'How maps reach this scene': 'Cum ajung hărțile la această scenă',
  'Slow flight': 'Zbor lent', 'Normal flight': 'Zbor normal', 'Cut (no flight)': 'Salt direct (fără zbor)',
  'Export handout': 'Exportă materialul', 'Export handout: one page per scene, print or save as PDF': 'Exportă materialul: o pagină pe scenă, de tipărit sau salvat ca PDF',
  'One page per scene with its picture and notes; print or save as PDF': 'O pagină pe scenă, cu imaginea și notițele ei; de tipărit sau salvat ca PDF',
  'Open a topic first': 'Deschide mai întâi un subiect', 'This topic has no scenes yet': 'Subiectul acesta nu are încă scene', 'Printing is blocked here': 'Tipărirea este blocată aici',
  '1 scene has no picture yet; show it once to make one': 'O scenă nu are încă imagine; arat-o o dată ca să se facă',
  '{0} scenes have no picture yet; show them once to make one': '{0} scene nu au încă imagine; arată-le o dată ca să se facă',
  '1 scene has no picture yet': 'O scenă nu are încă imagine', '{0} scenes have no picture yet': '{0} scene nu au încă imagine',
  'Make pictures first': 'Fă mai întâi imaginile', 'Print without them': 'Tipărește fără ele', 'Making pictures {0} of {1}': 'Se fac imaginile: {0} din {1}',
  'Stopped making pictures': 'Facerea imaginilor s-a oprit', 'Pictures ready': 'Imaginile sunt gata'
};

/* 10-layout.js */
/* ---------- app state, layouts, panes ---------- */
const App = {
  layout: 'focus', ratios: { two: .5, focus: .64, t1: 1 / 3, t2: 1 / 3, stack: .64, stackV: .5 },
  panes: [], focus: 0, zoomed: -1, topics: [], topicId: null, sceneIdx: -1,
  color: '#ff453a', lang: 'en'
};
const LAYOUTS = { one: { n: 1, name: 'Full' }, two: { n: 2, name: 'Halves' }, focus: { n: 2, name: 'Focus' }, three: { n: 3, name: 'Thirds' }, stack: { n: 3, name: 'Big + two' } };
const LAYOUT_KEYS = ['one', 'two', 'focus', 'three', 'stack'];
const VIEWS = {};
const TYPE_META = {
  empty: { name: 'Choose…', icon: 'plus', c: '#3a3a3c' },
  map: { name: 'Map', icon: 'globe', c: '#0a84ff' },
  wiki: { name: 'Wikipedia', icon: 'wiki', c: '#636366' },
  board: { name: 'Whiteboard', icon: 'board', c: '#ff9f0a' },
  pitch: { name: 'Football pitch', icon: 'pitch', c: '#30b158' },
  note: { name: 'Note', icon: 'note', c: '#30d158' },
  file: { name: 'File', icon: 'file', c: '#ff453a' },
  web: { name: 'Web page', icon: 'web', c: '#5ac8fa' },
  search: { name: 'Web search', icon: 'search', c: '#de5833' }
};
const GAP = 10;

function visibleIdx() { if (App.zoomed >= 0) return [App.zoomed]; return [...Array(LAYOUTS[App.layout].n).keys()]; }
function visiblePanes() { return visibleIdx().map(i => App.panes[i]); }

function computeRects(layout, W, H) {
  const g = GAP, r = App.ratios, portrait = W < 760 && H > W * 1.1;
  const cols = (fr) => { let x = 0; const tot = W - g * (fr.length - 1); return fr.map(f => { const w = tot * f; const o = [x, 0, w, H]; x += w + g; return o; }); };
  const rows = (fr) => { let y = 0; const tot = H - g * (fr.length - 1); return fr.map(f => { const h = tot * f; const o = [0, y, W, h]; y += h + g; return o; }); };
  switch (layout) {
    case 'one': return [[0, 0, W, H]];
    case 'two': return portrait ? rows([r.two, 1 - r.two]) : cols([r.two, 1 - r.two]);
    case 'focus': return portrait ? rows([r.focus, 1 - r.focus]) : cols([r.focus, 1 - r.focus]);
    case 'three': if (portrait) { const [a, b] = rows([.5, .5]); const w2 = (W - g) / 2; return [a, [0, b[1], w2, b[3]], [w2 + g, b[1], w2, b[3]]]; } return cols([r.t1, r.t2, 1 - r.t1 - r.t2]);
    case 'stack': {
      if (portrait) { const [a, b] = rows([r.stack, 1 - r.stack]); const w2 = (W - g) / 2; return [a, [0, b[1], w2, b[3]], [w2 + g, b[1], w2, b[3]]]; }
      const w1 = (W - g) * r.stack, w2 = W - w1 - g, h1 = (H - g) * r.stackV;
      return [[0, 0, w1, H], [w1 + g, 0, w2, h1], [w1 + g, h1 + g, w2, H - h1 - g]];
    }
  }
  return [[0, 0, W, H]];
}

function relayout() {
  const st = $('#stage'); const W = st.clientWidth, H = st.clientHeight;
  const vis = visibleIdx(); const R = computeRects(App.zoomed >= 0 ? 'one' : App.layout, W, H);
  st.classList.toggle('multi', vis.length > 1);
  const st0 = $('#stage'); let moved = false;
  App.panes.forEach((p, i) => {
    const k = vis.indexOf(i);
    if (k >= 0) {
      const [x, y, w, h] = R[k];
      if (!p.rect || Math.abs(p.rect[0] - w) > 1 || Math.abs(p.rect[1] - h) > 1) moved = true;
      p.el.style.transform = `translate(${x}px,${y}px)`; p.el.style.width = w + 'px'; p.el.style.height = h + 'px';
      p.el.classList.remove('off'); p.visible = true; p.el.removeAttribute('inert'); p.rect = [w, h];
    } else {
      if (!p.el.style.width) { p.el.style.width = W + 'px'; p.el.style.height = H + 'px'; }
      p.el.classList.add('off'); p.visible = false; p.el.setAttribute('inert', ''); if (!p.rect) p.rect = [W, H];
    }
  });
  /* heavy content (maps, boards, notes) waits for the layout animation to finish, then resizes once */
  if (moved && !st0.classList.contains('dragging') && !reduceMotion()) {
    st0.classList.add('animating'); clearTimeout(relayout.t);
    relayout.t = setTimeout(() => { st0.classList.remove('animating'); dispatchEvent(new Event('stage-settled')); }, 560);
  } else if (moved) dispatchEvent(new Event('stage-settled'));
  if (!App.panes[App.focus]?.visible) setFocus(vis[0]);
  placeGutters(R, W, H);
  Dock.sync();
  liftToolbars(R, vis);
}
/* keep pane toolbars clear of the dock when they share the bottom edge */
function liftToolbars(R, vis) {
  const d = $('#dock'); if (!d) return; const st = $('#stage').getBoundingClientRect(), dl = d.offsetLeft - d.offsetWidth / 2, dr = { left: dl, right: dl + d.offsetWidth, top: d.offsetTop };
  App.panes.forEach(p => { const k = vis.indexOf(p.i); let lift = false; if (k >= 0) { const [x, y, w, h] = R[k]; const L = st.left + x, Rr = L + w, B = st.top + y + h; lift = B > dr.top - 4 && Rr > dr.left && L < dr.right; } p.el.style.setProperty('--tbb', lift ? (innerHeight - dr.top + 8 - (innerHeight - st.bottom)) + 'px' : '10px'); });
}

function placeGutters(R, W, H) {
  const st = $('#stage'), specs = [], r = App.ratios, L = App.layout;
  const add = (cls, x, y, w, h, mv) => specs.push({ cls, x, y, w, h, mv });
  if (!(App.zoomed >= 0 || L === 'one' || (W < 760 && H > W * 1.1))) {
    if (L === 'two' || L === 'focus') add('v', R[0][2] + GAP / 2 - 8, 0, 0, H, (x) => { r[L] = clamp(x / (W - GAP), .18, .82); });
    if (L === 'three') {
      add('v', R[0][2] + GAP / 2 - 8, 0, 0, H, (x) => { const s = r.t1 + r.t2; r.t1 = clamp(x / (W - 2 * GAP), .12, s - .12); r.t2 = s - r.t1; });
      add('v', R[1][0] + R[1][2] + GAP / 2 - 8, 0, 0, H, (x) => { r.t2 = clamp(x / (W - 2 * GAP) - r.t1, .12, .88 - r.t1); });
    }
    if (L === 'stack') {
      add('v', R[0][2] + GAP / 2 - 8, 0, 0, H, (x) => { r.stack = clamp(x / (W - GAP), .25, .82); });
      add('h', R[1][0], R[1][3] + GAP / 2 - 8, R[1][2], 0, (x, y) => { r.stackV = clamp(y / (H - GAP), .15, .85); });
    }
  }
  let gs = $$('.gut', st);
  if (gs.length !== specs.length) { gs.forEach(g => g.remove()); gs = specs.map(() => makeGutter(st)); }
  specs.forEach((sp, i) => { const g = gs[i]; g.className = `gut ${sp.cls} chrome`; Object.assign(g.style, { left: sp.x + 'px', top: sp.y + 'px', width: sp.w ? sp.w + 'px' : '', height: sp.h ? sp.h + 'px' : '' }); g._mv = sp.mv; });
}
function makeGutter(st) {
  const g = el('<div class="gut chrome"><i></i></div>');
  g.addEventListener('pointerdown', e => {
    e.preventDefault(); g.setPointerCapture(e.pointerId); st.classList.add('dragging');
    const b = st.getBoundingClientRect();
    const mv = ev => { g._mv?.(ev.clientX - b.left, ev.clientY - b.top); relayout(); };
    const up = () => { st.classList.remove('dragging'); g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); saveLive(); };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
  st.append(g); return g;
}

function setLayout(name, ratios) {
  if (!LAYOUTS[name]) return;
  App.layout = name; if (ratios) Object.assign(App.ratios, ratios);
  App.zoomed = -1; relayout(); App.panes.forEach(p => p.refresh()); saveLive();
}
const settling = () => $('#stage')?.classList.contains('animating');
function setFocus(i) { if (i == null || !App.panes[i]) return; App.focus = i; App.panes.forEach((p, k) => p.el.classList.toggle('focus', k === i)); }
function toggleZoom(i = App.focus) { App.zoomed = App.zoomed === i ? -1 : i; if (App.zoomed >= 0) setFocus(i); relayout(); App.panes.forEach(p => p.refresh()); }
function swapPanes(i, j) {
  const P = App.panes; [P[i], P[j]] = [P[j], P[i]];
  P.forEach((p, k) => { p.i = k; p.el.dataset.i = k; });
  if (App.focus === i) setFocus(j); else if (App.focus === j) setFocus(i);
  relayout(); P.forEach(p => p.refresh()); saveLive();
}

function defaultState(kind) {
  switch (kind) {
    case 'map': return { type: 'map', style: 'atlas', proj: 'globe', terrain: false, labels: true, cam: { center: [12, 30], zoom: 2.2, bearing: 0, pitch: 0 }, paint: {}, pins: [], texts: [], routes: [], areas: [], area: null };
    case 'wiki': return { type: 'wiki', lang: App.lang, title: '', scroll: 0, z: 1 };
    case 'board': return { type: 'board', bg: 'white', strokes: [] };
    case 'pitch': return { type: 'board', bg: 'pitch', strokes: [], formA: '4-3-3', formB: '4-4-2', show: 'both' };
    case 'note': return { type: 'note', text: tx('# A clear title\n- One idea per line\n- **Bold** what matters\n- ==Highlight== the punchline') };
    case 'file': return { type: 'file', id: null, page: 1 };
    case 'web': return { type: 'web', url: '' };
    case 'search': return { type: 'search', q: '' };
  }
  return { type: 'empty' };
}

/* choose where new content should open */
function targetPane(type) {
  const vis = visiblePanes(); const f = App.panes[App.focus];
  const same = (f.visible && f.view?.type === type) ? f : vis.find(p => p.view?.type === type);
  if (same) return same;
  const empty = vis.find(p => p.view?.type === 'empty'); if (empty) return empty;
  if (type !== 'map') {
    if (vis.length === 1 && vis[0].view?.type === 'map') { const keep = vis[0].i; if (keep !== 0) swapPanes(keep, 0); setLayout('focus'); return App.panes[1]; }
    if (f.visible && f.view?.type !== 'map') return f;
    return vis.find(p => p.view?.type !== 'map') || f;
  }
  return f.visible ? f : vis[0];
}

class PaneHost {
  constructor(i) {
    this.i = i; this.visible = false;
    this.el = el(`<section class="pane" data-i="${i}"><div class="pane-body"></div><div class="ph chrome"><button class="ph-pill glass" title="Change what this pane shows"></button><div class="ph-r glass"><button class="ib" data-a="max"></button></div></div></section>`);
    this.body = $('.pane-body', this.el); this.pill = $('.ph-pill', this.el); this.maxBtn = $('[data-a=max]', this.el);
    this.el.addEventListener('pointerdown', () => setFocus(this.i), true);
    this.pill.onclick = () => this.typeMenu();
    this.maxBtn.onclick = () => toggleZoom(this.i);
    this.pill.ondblclick = () => toggleZoom(this.i);
    this.view = null;
  }
  set(state, opts = {}) {
    state = state && VIEWS[state.type] ? state : { type: 'empty' };
    if (this.view && this.view.type === state.type && this.view.apply) { try { this.view.apply(clone(state), opts); } catch (e) { console.error(e); } }
    else {
      try { this.view?.destroy?.(); } catch (e) { console.error(e); }
      this.body.innerHTML = '';
      try { this.view = new VIEWS[state.type](this, clone(state), opts); }
      catch (e) { console.error(e); this.body.innerHTML = ''; this.view = new VIEWS.empty(this, { type: 'empty' }); }
    }
    this.refresh();
  }
  get() { try { return this.view?.serialize ? this.view.serialize() : { type: 'empty' }; } catch (e) { console.error(e); return { type: 'empty' }; } }
  kind() { const v = this.view; if (!v) return 'empty'; return v.type === 'board' && v.st?.bg === 'pitch' ? 'pitch' : v.type; }
  refresh() {
    const k = this.kind(), m = TYPE_META[k] || TYPE_META.empty; const t = this.view?.title?.() || m.name;
    this.pill.innerHTML = icon(m.icon) + `<span>${esc(t)}</span>` + icon('caret', 'caret');
    const z = App.zoomed === this.i; this.maxBtn.innerHTML = icon(z ? 'min' : 'max'); this.maxBtn.title = z ? 'Back to the layout (F)' : 'Full screen this pane (F)';
  }
  changed() { this.refresh(); saveLive(); Dock.sync(); }
  typeMenu() {
    const k = this.kind(); const items = [{ label: 'Show in this pane' }];
    ['map', 'wiki', 'search', 'board', 'pitch', 'note', 'file', 'web'].forEach(t => items.push({ id: t, text: TYPE_META[t].name, icon: TYPE_META[t].icon, on: t === k }));
    const vis = visibleIdx(); const pos = vis.indexOf(this.i);
    if (vis.length > 1) {
      items.push('-');
      if (pos > 0) items.push({ id: 'swapL', text: 'Swap with the pane before', icon: 'swap' });
      if (pos >= 0 && pos < vis.length - 1) items.push({ id: 'swapR', text: 'Swap with the pane after', icon: 'swap' });
    }
    items.push('-', { id: 'empty', text: 'Clear this pane', icon: 'close' });
    Menu.open(this.pill, items, id => {
      if (id === 'swapL') return swapPanes(this.i, vis[pos - 1]);
      if (id === 'swapR') return swapPanes(this.i, vis[pos + 1]);
      if (id === k && id !== 'empty') return;
      this.set(defaultState(id)); this.changed();
    });
  }
}

VIEWS.empty = class {
  constructor(host) {
    this.type = 'empty'; this.host = host;
    const e = el(`<div class="empty"><h3>What should this pane show?</h3><div class="tiles"></div><p>Or press <kbd>${MOD}K</kbd> and search a place or an article</p></div>`);
    ['map', 'wiki', 'search', 'board', 'note', 'file', 'web', 'pitch'].forEach(t => {
      const m = TYPE_META[t]; const b = el(`<button class="tile" style="--c:${m.c}">${icon(m.icon)}<span>${esc(m.name)}</span></button>`);
      b.onclick = () => { host.set(defaultState(t)); host.changed(); };
      $('.tiles', e).append(b);
    });
    host.body.append(e);
  }
  serialize() { return { type: 'empty' }; }
  title() { return tx('Choose…'); }
};

function liveNow() {
  store.set('live', { layout: App.layout, ratios: App.ratios, panes: App.panes.map(p => p.get()), topicId: App.topicId, sceneIdx: App.sceneIdx, focus: App.focus });
}
const saveLive = debounce(liveNow, 700);

/* 20-map.js */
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

/* 22-facts.js */
/* ---------- country fact card: Wikidata (query.wikidata.org SPARQL, key-free, CORS) ---------- */
/* One small query per country and language, answers kept in memory for the session. Countries are found by their ISO 3166-1
   numeric code (P299, the `code` of the Natural Earth shapes); the few places without one by their English Wikipedia article. */
const WD_SPARQL = 'https://query.wikidata.org/sparql';
const FACT_NAMES = { 'N. Cyprus': 'Northern Cyprus' };
const Facts = {
  cache: new Map(),
  query(code, name, lang) {
    const L = /^[a-z-]{2,12}$/.test(lang || '') ? lang : 'en', q = s => '"' + String(s).replace(/["\\]/g, '') + '"';
    const who = /^\d{3}$/.test(code) ? `?c wdt:P299 ${q(code)} .`
      : `?en schema:about ?c ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ${q(FACT_NAMES[name] || name)}@en .`;
    return `SELECT ?c ?cLabel ?flag ?capLabel ?pop ?area ?gdp ?headLabel ?art WHERE { ${who}
      FILTER NOT EXISTS { ?c wdt:P576 [] }
      OPTIONAL { ?c wdt:P41 ?flag } OPTIONAL { ?c wdt:P36 ?cap } OPTIONAL { ?c wdt:P1082 ?pop } OPTIONAL { ?c wdt:P2046 ?area }
      OPTIONAL { ?c wdt:P2131 ?gdp } OPTIONAL { ?c wdt:P35 ?head }
      OPTIONAL { ?art schema:about ?c ; schema:isPartOf <https://${L}.wikipedia.org/> }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "${L},en" . } } LIMIT 60`;
  },
  /* resolves to {name, flag, capital[], population, area, gdp, head[], title} or null (no answer / offline) */
  get(code, name, lang = App.lang || 'en') {
    const k = lang + ':' + code;
    if (!this.cache.has(k)) {
      const p = (async () => {
        if (!NET.ok || !code || code === 'X-IndianOceanTer' || code === 'X-SiachenGlacier') return null;
        const j = await getJSON(`${WD_SPARQL}?format=json&query=${encodeURIComponent(this.query(code, name, lang))}`, 12000);
        return this.pick(j?.results?.bindings || []);
      })().catch(() => { this.cache.delete(k); return null; });
      this.cache.set(k, p);
    }
    return this.cache.get(k);
  },
  pick(rows) {
    if (!rows.length) return null;
    const c0 = rows[0].c?.value; rows = rows.filter(r => r.c?.value === c0);   // two live entities with one code: keep the first
    const v = f => rows.map(r => r[f]?.value).filter(Boolean), uniq = a => [...new Set(a)];
    const num = f => { const n = v(f).map(Number).filter(isFinite); return n.length ? Math.max(...n) : null; };
    const label = f => uniq(v(f)).filter(s => !/^Q\d+$/.test(s) && !/^https?:/.test(s));   // unlabelled items come back as ids
    const art = v('art')[0];
    return {
      name: v('cLabel')[0] || '', flag: v('flag')[0] || '', capital: label('capLabel').slice(0, 2), head: label('headLabel').slice(0, 2),
      population: num('pop'), area: num('area'), gdp: num('gdp'),
      title: art ? decodeURIComponent(art.split('/wiki/')[1] || '').replace(/_/g, ' ') : ''
    };
  },
  /* flag files are Commons "Special:FilePath" links; ask for a small rendering */
  flagUrl(u) { return /^https?:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\//.test(u) ? u.replace(/^http:/, 'https:') + '?width=120' : ''; }
};
function fmtBig(n, money) {
  if (n == null) return '';
  const L = I18n.lang, s = money ? '$' : '', f = (x, u) => {
    const v = x >= 100 ? Math.round(x) : +x.toFixed(x >= 10 ? 1 : 2), num = v.toLocaleString(L, { maximumFractionDigits: 2 });
    if (L !== 'ro') return s + num + ' ' + u;
    const de = Number.isInteger(v) && (v % 100 >= 20 || (v >= 100 && v % 100 === 0)) ? 'de ' : '';
    return s + num + ' ' + de + (u === 'trillion' ? 'mii de miliarde' : v === 1 ? { billion: 'miliard', million: 'milion' }[u] : { billion: 'miliarde', million: 'milioane' }[u]);
  };
  if (n >= 1e12) return f(n / 1e12, 'trillion');
  if (n >= 1e9) return f(n / 1e9, 'billion');
  if (n >= 1e6) return f(n / 1e6, 'million');
  return s + Math.round(n).toLocaleString(L);
}
function fmtArea(n) { return n == null ? '' : Math.round(n).toLocaleString(I18n.lang) + ' km²'; }

/* 24-geo.js */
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
      try {
        const fc = parseGeo(await rec.blob.text()); if (!fc.features.length) return null;
        /* dates: per feature (_y0/_y1) or, failing that, the whole file is one year's snapshot (world_1880.geojson) */
        const ys = new Set(); fc.features.forEach(f => { const p = f.properties; if (p._y0 != null) ys.add(p._y0); if (p._y1 != null) ys.add(p._y1); });
        const year = ys.size ? null : fileYear(rec.name);
        return { fc, bbox: geoBBox(fc), n: fc.features.length, name: rec.name, year, dates: [...ys].sort((a, b) => a - b) };
      }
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
    const q = { ...p, _label: typeof nm === 'string' || typeof nm === 'number' ? String(nm).slice(0, 80) : '' };
    const y0 = featYear(p, Y0_KEYS), y1 = featYear(p, Y1_KEYS); if (y0 != null) q._y0 = y0; else delete q._y0; if (y1 != null) q._y1 = y1; else delete q._y1;
    return { type: 'Feature', properties: q, geometry: f.geometry };
  });
  return { type: 'FeatureCollection', features };
}
/* feature dates: the first of these properties that holds a year (a number, "1914", "1914-07-28", "-500", "500 BC") */
const Y0_KEYS = ['start', 'START', 'Start', 'start_year', 'startYear', 'year_start', 'from', 'FROM', 'begin', 'since', 'inhabitedSince', 'gwsyear'];
const Y1_KEYS = ['end', 'END', 'End', 'end_year', 'endYear', 'year_end', 'to', 'TO', 'until', 'inhabitedUntil', 'gweyear'];
function featYear(p, keys) {
  for (const k of keys) {
    const v = p[k]; if (v == null || v === '') continue;
    if (typeof v === 'number') { if (isFinite(v) && Math.abs(v) < 1e6) return Math.round(v); continue; }
    const m = String(v).trim().match(/^(-?\d{1,6})(?:\s*(BCE?))?(?:-\d\d(?:-\d\d(?:[T ].*)?)?)?$/i);
    if (m) return m[2] ? -Math.abs(+m[1]) : +m[1];
  }
  return null;
}
/* a year at the end of a file name: world_1880.geojson → 1880, world_bc300.geojson → -300, map 1500 BC.kml → -1500 */
function fileYear(name) {
  const b = String(name || '').replace(/\.[a-z]+$/i, ''), m = b.match(/(?:^|[^a-z0-9])(?:bce?[ _-]?(\d{1,6})|(\d{3,4})(?:[ _-]?(bce?|ad|ce))?)$/i);
  if (!m) return null;
  return m[1] ? -+m[1] : /^bc/i.test(m[3] || '') ? -+m[2] : +m[2];
}
const fmtYear = y => y < 0 ? tx('{0} BC', -y) : String(y);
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
    const gs = await Promise.all(ls.map(l => GeoFiles.get(l.fileId))); if (tok !== this.lyrTok || !this.styleReady || this.map !== m) return;
    const Y = this.layerYear(gs), pick = Y == null ? null : this.snapPick(gs, Y);
    for (const [i, l] of ls.entries()) {
      const g = gs[i]; if (!g) continue;
      const s = 'ov-L-' + l.fileId, c = l.c || '#ff9f0a', op = l.opacity ?? LAYER_OPACITY, vis = l.hidden ? 'none' : 'visible';
      /* a year snapshot that is not the one for this year fades out; dated features outside the year are filtered away */
      const k = g.year != null && Y != null && g !== pick ? 0 : 1;
      const when = Y != null && g.dates.length ? [['<=', ['number', ['get', '_y0'], -1e9], Y], ['>=', ['number', ['get', '_y1'], 1e9], Y]] : [];
      const f = base => !k ? ['literal', false] : when.length ? ['all', base, ...when] : base;
      try {
        if (!m.getSource(s)) m.addSource(s, { type: 'geojson', data: g.fc });
        const before = m.getLayer('ov-area-glow') ? 'ov-area-glow' : undefined, add = o => { if (!m.getLayer(o.id)) m.addLayer(o, before); };
        add({ id: s + '-fill', type: 'fill', source: s, filter: POLY_T, paint: {} });
        add({ id: s + '-line', type: 'line', source: s, filter: ['!', POINT_T], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.2, 6, 2.4] } });
        add({ id: s + '-pt', type: 'circle', source: s, filter: POINT_T, paint: { 'circle-radius': 5, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.5 } });
        add({ id: s + '-lbl', type: 'symbol', source: s, filter: ['!=', ['get', '_label'], ''], layout: { 'text-field': ['get', '_label'], 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 10.5, 6, 15], 'text-max-width': 8, 'text-offset': ['case', POINT_T, ['literal', [0, 1.1]], ['literal', [0, 0]]], 'text-anchor': ['case', POINT_T, 'top', 'center'] }, paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(0,0,0,.75)', 'text-halo-width': 1.4 } });
        m.setFilter(s + '-fill', f(POLY_T)); m.setFilter(s + '-line', f(['!', POINT_T])); m.setFilter(s + '-pt', f(POINT_T)); m.setFilter(s + '-lbl', f(['!=', ['get', '_label'], '']));
        m.setPaintProperty(s + '-fill', 'fill-color', c); m.setPaintProperty(s + '-fill', 'fill-opacity', op);
        m.setPaintProperty(s + '-line', 'line-color', c); m.setPaintProperty(s + '-line', 'line-opacity', Math.min(1, .55 + op));
        m.setPaintProperty(s + '-pt', 'circle-color', c);
        ['fill', 'line', 'pt', 'lbl'].forEach(n => m.setLayoutProperty(`${s}-${n}`, 'visibility', vis));
      } catch (e) { console.warn('layer', e); }
    }
    this.yearBar(gs);
  },
  /* years the slider stops at: snapshot years and feature start/end years of the shown layers */
  layerStops(gs) {
    const ys = new Set(); (this.st.layers || []).forEach((l, i) => { const g = gs[i]; if (!g || l.hidden) return; if (g.year != null) ys.add(g.year); g.dates.forEach(y => ys.add(y)); });
    return [...ys].sort((a, b) => a - b);
  },
  /* the year in use: st.year, or none (everything shown) when no shown layer has dates */
  layerYear(gs) { return this.st.year != null && this.layerStops(gs).length ? this.st.year : null; },
  /* the snapshot for year Y: the latest shown one at or before it */
  snapPick(gs, Y) {
    let best = null; (this.st.layers || []).forEach((l, i) => { const g = gs[i]; if (g && !l.hidden && g.year != null && g.year <= Y && (!best || g.year > best.year)) best = g; });
    return best;
  },
  /* glass bar at the top of the map: the year (stays while presenting) and, as fading chrome, the arrows and the slider */
  yearBar(gs) {
    const stops = this.layerStops(gs), Y = this.layerYear(gs);
    if (!stops.length || Y == null) { this.ybar?.remove(); this.ybar = null; return; }
    if (!this.ybar) {
      const b = this.ybar = el(`<div class="ybar"><div class="yb-row"><button class="ib glass chrome" data-y="-1" title="Previous date ([)" aria-label="Previous date">${icon('prev')}</button><b class="yb-y glass" translate="no" aria-live="polite"></b><button class="ib glass chrome" data-y="1" title="Next date (])" aria-label="Next date">${icon('next')}</button></div><input class="chrome" type="range" step="1" title="Year" aria-label="Year"></div>`);
      const rg = $('input', b);
      rg.oninput = () => this.setYear(+rg.value, false); rg.onchange = () => this.host.changed();
      b.addEventListener('click', e => { const d = e.target.closest('[data-y]')?.dataset.y; if (d) this.stepYear(+d); });
      ['pointerdown', 'mousedown', 'touchstart', 'dblclick', 'wheel'].forEach(t => b.addEventListener(t, e => e.stopPropagation(), { passive: true }));
      this.host.body.append(b);
    }
    const rg = $('input', this.ybar), lo = stops[0], hi = Math.max(stops[stops.length - 1], lo + 1);
    rg.min = lo; rg.max = hi; if (document.activeElement !== rg) rg.value = Y;
    $('.yb-y', this.ybar).textContent = fmtYear(Y);
    $('[data-y="-1"]', this.ybar).disabled = !stops.some(y => y < Y); $('[data-y="1"]', this.ybar).disabled = !stops.some(y => y > Y);
  },
  setYear(y, save = true) { if (this.st.year === y) return; this.st.year = y; this.syncLayers(); if (save) this.host.changed(); },
  /* jump to the previous/next date of the shown layers; false when there is none */
  async stepYear(d) {
    const gs = await Promise.all((this.st.layers || []).map(l => GeoFiles.get(l.fileId))), stops = this.layerStops(gs), Y = this.layerYear(gs);
    if (Y == null) return false;
    const y = d < 0 ? stops.filter(v => v < Y).pop() : stops.find(v => v > Y);
    if (y == null) return false;
    this.setYear(y); return true;
  },
  /* add a library file as a layer (or show it again if it is already here), then frame it */
  async addLayer(fileId) {
    const g = await GeoFiles.get(fileId);
    if (!g) return toast('That file has no map shapes Stage can read');
    const ls = this.st.layers = this.st.layers || [];
    let l = ls.find(x => x.fileId === fileId);
    if (l) delete l.hidden; else { l = { fileId, c: COLORS[(ls.length + 2) % 6], opacity: LAYER_OPACITY }; ls.push(l); }
    /* a year snapshot moves the slider to its year; dated features start at their earliest date when no year is set */
    if (g.year != null) this.st.year = g.year; else if (g.dates.length && this.st.year == null) this.st.year = g.dates[0];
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

/* 30-wiki.js */
/* ---------- Wikipedia reader pane ---------- */
const WIKI_LANGS = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['it', 'Italiano'], ['es', 'Español'], ['pt', 'Português'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['ro', 'Română'], ['sv', 'Svenska'], ['tr', 'Türkçe'], ['uk', 'Українська'], ['ru', 'Русский'], ['ar', 'العربية'], ['zh', '中文'], ['ja', '日本語']];
const DROP_SECTIONS = /^(references|notes|citations|sources|bibliography|external_links|further_reading|see_also|footnotes|notes_and_references|explanatory_notes|works_cited)$/i;

VIEWS.wiki = class {
  constructor(host, st) {
    this.type = 'wiki'; this.host = host; this.st = Object.assign(defaultState('wiki'), st); this.back = []; this.sum = null;
    this.el = el('<div class="wiki"><article class="wk"></article></div>'); this.art = $('.wk', this.el);
    host.body.append(this.el);
    this.el.addEventListener('scroll', debounce(() => { this.st.scroll = Math.round(this.el.scrollTop); saveLive(); }, 400), { passive: true });
    this.el.addEventListener('click', e => this.onLink(e));
    this.buildToolbar();
    if (this.st.title) this.load(this.st.title, { scroll: this.st.scroll, push: false }); else this.blank();
  }
  blank() { this.art.innerHTML = `<div class="wk-msg"><b>Wikipedia</b>${tx('Type an article name below, or press ⌘K.')}</div>`; setTimeout(() => this.inp?.focus(), 60); }
  async load(title, { scroll = 0, push = true } = {}) {
    if (!title) return this.blank();
    if (push && this.st.title && this.st.title !== title) this.back.push(this.st.title);
    this.st.title = title; this.st.scroll = scroll; this.host.changed(); this.sum = null; this.syncToolbar();
    const lang = this.st.lang || 'en', base = `https://${lang}.wikipedia.org`, token = this.token = uid();
    this.art.style.setProperty('--z', this.st.z || 1);
    this.art.innerHTML = `<h1>${esc(title)}</h1><div class="wk-skel" style="width:40%"></div><div class="wk-skel"></div><div class="wk-skel"></div><div class="wk-skel" style="width:80%"></div><div class="wk-skel"></div><div class="wk-skel" style="width:65%"></div>`;
    try {
      const [sum, parse] = await Promise.all([
        getJSON(`${base}/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`).catch(() => null),
        getJSON(`${base}/w/api.php?action=parse&format=json&formatversion=2&origin=*&redirects=1&prop=text|displaytitle&disableeditsection=1&page=${encodeURIComponent(title)}`, 15000)
      ]);
      if (token !== this.token) return;
      if (parse.error) throw Object.assign(new Error(parse.error.info), { nf: true });
      this.sum = sum; this.render(parse.parse, sum);
      if (parse.parse.title && parse.parse.title !== this.st.title) { this.st.title = parse.parse.title; this.host.changed(); }
      requestAnimationFrame(() => { this.el.style.scrollBehavior = 'auto'; this.el.scrollTop = scroll; this.el.style.scrollBehavior = ''; });
    } catch (e) {
      if (token !== this.token) return;
      this.art.innerHTML = e.nf ? `<div class="wk-msg"><b>${tx('No article called “{0}”', esc(title))}</b>Try another spelling, or search below.</div>`
        : `<div class="wk-msg"><b>Wikipedia is out of reach</b>${NET.ok ? 'Check the internet connection and try again.' : 'This preview cannot reach the internet. Open the downloaded Stage.html in Chrome, Safari or Edge for live Wikipedia.'}</div>`;
    }
    this.syncToolbar();
  }
  render(p, sum) {
    const doc = new DOMParser().parseFromString(`<div>${p.text}</div>`, 'text/html'); const root = doc.body.firstElementChild;
    root.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,.mw-editsection,.navbox,.navbox-styles,.vertical-navbox,.ambox,.ombox,.tmbox,.mbox-small,.metadata,.noprint,.sistersitebox,.side-box,.mw-empty-elt,#toc,.toc,.reference,.mw-references-wrap,ol.references,.reflist,.refbegin,.portalbox,.portal-bar,.authority-control,.shortdescription,.mw-cite-backlink,.navigation-not-searchable,.box-Multiple_issues').forEach(n => n.remove());
    root.querySelectorAll('.mw-heading2,h2').forEach(hd => {
      const h2 = hd.matches('h2') ? hd : hd.querySelector('h2'); if (!h2) return;
      const id = h2.id || h2.querySelector('.mw-headline')?.id || h2.textContent.trim().replace(/\s+/g, '_');
      if (!DROP_SECTIONS.test(id)) return;
      const start = hd.parentElement?.classList.contains('mw-heading') ? hd.parentElement : hd;
      let n = start.nextSibling; while (n && !(n.nodeType === 1 && (n.matches('.mw-heading2') || n.matches('h2')))) { const nx = n.nextSibling; n.remove(); n = nx; }
      start.remove();
    });
    root.querySelectorAll('*').forEach(n => { [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || (a.name === 'href' && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name); }); });
    root.querySelectorAll('img').forEach(img => {
      ['src', 'srcset'].forEach(k => { const v = img.getAttribute(k); if (v) img.setAttribute(k, v.replace(/(^|\s|,)\/\//g, '$1https://')); });
      img.loading = 'lazy'; img.decoding = 'async';
    });
    root.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if (!h.startsWith('/wiki/') && !h.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; if (h.startsWith('//')) a.href = 'https:' + h; } });
    let hero = '';
    if (sum?.thumbnail?.source) {
      const big = sum.originalimage?.width <= 1800 ? sum.originalimage.source : sum.thumbnail.source.replace(/\/\d+px-/, '/1400px-');
      hero = `<figure class="wk-hero" style="float:none;max-width:none;margin:0 0 22px"><img src="${esc(big)}" alt=""></figure>`;
      root.querySelectorAll('.infobox img').forEach((im, k) => { if (k === 0 && hero) { const tr = im.closest('tr'); if (tr && tr.querySelectorAll('img').length === 1 && !tr.textContent.trim()) tr.remove(); } });
    }
    const title = (p.displaytitle || p.title || '').replace(/<[^>]+>/g, '');
    this.art.innerHTML = `${hero}<h1>${esc(title)}</h1>${sum?.description ? `<p class="desc">${esc(sum.description)}</p>` : ''}`;
    const body = document.createElement('div'); body.className = 'wk-body'; body.setAttribute('translate', 'no'); [...root.childNodes].forEach(n => body.append(document.importNode(n, true)));
    this.art.append(body);
  }
  onLink(e) {
    const a = e.target.closest('a'); if (!a) return; const h = a.getAttribute('href') || '';
    if (h.startsWith('#')) { e.preventDefault(); const t = this.el.querySelector(`[id="${CSS.escape(decodeURIComponent(h.slice(1)))}"]`); t?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (h.startsWith('/wiki/')) {
      e.preventDefault(); const t = decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ');
      if (/^(File|Category|Help|Special|Template|Wikipedia|Portal|Talk|Datei|Fichier|Kategorie|Catégorie):/i.test(t)) { window.open(`https://${this.st.lang}.wikipedia.org${h}`, '_blank', 'noopener'); return; }
      this.load(t);
    }
  }
  buildToolbar() {
    const tb = el(`<div class="tb mid glass chrome">
      <button class="ib" data-a="back" title="Back">${icon('prev')}</button>
      <input type="search" placeholder="Search Wikipedia" aria-label="Search Wikipedia" enterkeyhint="search">
      <button class="tb-txt" data-a="lang" title="Language"></button>
      <button class="ib" data-a="smaller" title="Smaller text"><span style="font-weight:700;font-size:13px">A</span></button>
      <button class="ib" data-a="bigger" title="Bigger text"><span style="font-weight:700;font-size:19px">A</span></button>
      <button class="ib" data-a="map" title="Show this place on the map">${icon('pin')}</button>
      <a class="ib" data-a="open" title="Open on wikipedia.org" target="_blank" rel="noopener">${icon('link')}</a>
    </div>`);
    this.inp = $('input', tb);
    const sugg = el('<div class="sugg glass chrome" hidden></div>'); this.sugg = sugg; let sel = -1, items = [];
    const show = () => { sugg.hidden = !items.length; sugg.innerHTML = items.map((it, i) => `<button class="${i === sel ? 'sel' : ''}" data-i="${i}"><b>${esc(it.t)}</b>${it.d ? `<small>${esc(it.d)}</small>` : ''}</button>`).join(''); };
    const q = debounce(async v => {
      if (!v.trim()) { items = []; return show(); }
      try { const r = await getJSON(`https://${this.st.lang}.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=6&search=${encodeURIComponent(v)}`); if (this.inp.value !== v) return; items = r[1].map((t, i) => ({ t, d: r[2][i] })); sel = -1; show(); } catch (e) { items = []; show(); }
    }, 220);
    this.inp.addEventListener('input', () => q(this.inp.value));
    this.inp.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); show(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(-1, sel - 1); show(); e.preventDefault(); }
      else if (e.key === 'Enter') { const t = items[sel]?.t || items[0]?.t || this.inp.value.trim(); if (t) { this.load(t); this.inp.value = ''; items = []; show(); this.inp.blur(); } }
      else if (e.key === 'Escape') { items = []; show(); this.inp.blur(); }
    });
    this.inp.addEventListener('blur', () => setTimeout(() => { items = []; show(); }, 180));
    sugg.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); this.load(items[+b.dataset.i].t); this.inp.value = ''; items = []; show(); this.inp.blur(); });
    tb.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'back') { const t = this.back.pop(); if (t) this.load(t, { push: false }); }
      if (a === 'smaller' || a === 'bigger') { this.st.z = clamp(+((this.st.z || 1) + (a === 'bigger' ? .12 : -.12)).toFixed(2), .76, 1.84); this.art.style.setProperty('--z', this.st.z); this.host.changed(); }
      if (a === 'lang') Menu.open(b, WIKI_LANGS.map(([k, n]) => ({ id: k, text: n, k: k, on: k === this.st.lang })), id => { const old = this.st.lang; this.st.lang = id; App.lang = id; store.set('lang', id); this.syncToolbar(); if (this.st.title && old !== id) this.langSwitch(old, id); }, { up: true });
      if (a === 'map') this.showOnMap();
    });
    this.tb = tb; this.host.body.append(sugg, tb); this.syncToolbar();
  }
  async langSwitch(from, lang) {
    let t = null;
    try { const r = await getJSON(`https://${from}.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=langlinks&lllang=${lang}&titles=${encodeURIComponent(this.st.title)}`); t = Object.values(r.query.pages)[0]?.langlinks?.[0]?.['*']; } catch (e) { }
    this.back = []; if (t) this.load(t, { push: false }); else { toast('No version of this article in that language'); this.st.lang = from; App.lang = from; this.syncToolbar(); }
  }
  showOnMap() {
    const c = this.sum?.coordinates; if (!c) return toast('This article has no location');
    const d = (this.sum.description || '').toLowerCase();
    const kind = /country|state in|sovereign|republic|kingdom/.test(d) ? 'country' : /city|capital|town|municipality/.test(d) ? 'city' : /region|province|state of|peninsula|island/.test(d) ? 'state' : /strait|canal|sea|gulf|lake|river/.test(d) ? 'county' : undefined;
    App.showPlace({ name: this.st.title, lat: c.lat, lng: c.lon, kind, zoom: kind ? undefined : 8, query: this.st.title });
  }
  syncToolbar() {
    if (!this.tb) return; const q = a => $(`[data-a=${a}]`, this.tb);
    q('lang').textContent = (this.st.lang || 'en').toUpperCase(); q('back').disabled = !this.back.length;
    q('map').disabled = !this.sum?.coordinates;
    q('open').href = this.st.title ? `https://${this.st.lang}.wikipedia.org/wiki/${encodeURIComponent(this.st.title.replace(/ /g, '_'))}` : `https://${this.st.lang}.wikipedia.org`;
  }
  key(e) { if (e.key === ' ' && !e.shiftKey) { this.el.scrollBy({ top: this.el.clientHeight * .8, behavior: 'smooth' }); return true; } return false; }
  apply(st) { const t = this.st.title, l = this.st.lang; this.st = Object.assign(defaultState('wiki'), st); this.art.style.setProperty('--z', this.st.z || 1); if (st.title !== t || st.lang !== l) { this.back = []; this.load(st.title, { scroll: st.scroll || 0, push: false }); } else { this.el.scrollTo({ top: st.scroll || 0, behavior: 'smooth' }); } this.syncToolbar(); }
  serialize() { return { ...clone(this.st), scroll: Math.round(this.el.scrollTop) }; }
  title() { return this.st.title || tx('Wikipedia'); }
  destroy() { this.token = null; }
};

/* 40-board.js */
/* ---------- whiteboard: shapes, notes, pictures, world map, timeline, football pitch ---------- */
const BW = 1600, BH = 1000;
const PS = Math.min(1480 / 105, 920 / 68), PX0 = (BW - 105 * PS) / 2, PY0 = (BH - 68 * PS) / 2;
const m2v = (x, y) => [PX0 + x * PS, PY0 + y * PS];
const v2m = (x, y) => [(x - PX0) / PS, (y - PY0) / PS];
const FORMS = {
  '4-3-3': { p: [[5, 34], [20, 8], [18, 25], [18, 43], [20, 60], [34, 19], [31, 34], [34, 49], [47, 10], [50, 34], [47, 58]], n: [1, 2, 4, 5, 3, 8, 6, 10, 7, 9, 11] },
  '4-4-2': { p: [[5, 34], [20, 8], [18, 25], [18, 43], [20, 60], [35, 9], [33, 26], [33, 42], [35, 59], [48, 27], [48, 41]], n: [1, 2, 5, 6, 3, 7, 4, 8, 11, 9, 10] },
  '4-2-3-1': { p: [[5, 34], [20, 8], [18, 25], [18, 43], [20, 60], [30, 26], [30, 42], [41, 11], [41, 34], [41, 57], [50, 34]], n: [1, 2, 4, 5, 3, 6, 8, 7, 10, 11, 9] },
  '3-5-2': { p: [[5, 34], [18, 18], [17, 34], [18, 50], [36, 5], [32, 22], [29, 34], [32, 46], [36, 63], [48, 27], [48, 41]], n: [1, 4, 5, 6, 2, 8, 10, 7, 3, 9, 11] },
  '5-3-2': { p: [[5, 34], [23, 5], [18, 19], [17, 34], [18, 49], [23, 63], [33, 20], [31, 34], [33, 48], [47, 27], [47, 41]], n: [1, 2, 4, 5, 6, 3, 8, 10, 7, 9, 11] }
};
function formation(name, side) { const f = FORMS[name] || FORMS['4-3-3']; return f.p.map(([x, y], i) => side === 'a' ? [x, y, f.n[i]] : [105 - x, 68 - y, f.n[i]]); }
const BOARD_BGS = {
  white: { name: 'White board', fill: '#ffffff' }, dots: { name: 'Dotted', fill: '#ffffff' }, grid: { name: 'Grid paper', fill: '#ffffff' }, lined: { name: 'Lined paper', fill: '#fffdf7' },
  world: { name: 'World map', fill: '#eaf2f8' }, timeline: { name: 'Timeline', fill: '#ffffff' },
  chalk: { name: 'Chalkboard', fill: '#1e2b27', dark: 1 }, dark: { name: 'Dark board', fill: '#1c1c1e', dark: 1 }, pitch: { name: 'Football pitch', fill: '#2f8f4d', dark: 1 }
};
const TEAM = { a: '#0a84ff', b: '#ff453a' };
const CANVAS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", Roboto, sans-serif';
const SHAPES = { line: { name: 'Line', icon: 'line' }, sarrow: { name: 'Straight arrow', icon: 'arrow' }, arrow: { name: 'Curved arrow (follows your hand)', icon: 'carrow' }, rect: { name: 'Rectangle', icon: 'rect' }, ellipse: { name: 'Circle / ellipse', icon: 'ellipse' } };
const WIDTH = { pen: [3, 5, 9], hl: [16, 26, 40], shape: [3.5, 6, 10], text: [30, 44, 66] };
const mix = (hex, t) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r + (255 - r) * t)},${Math.round(g + (255 - g) * t)},${Math.round(b + (255 - b) * t)})`; };
let _worldPath = null;
function worldPath() {
  if (_worldPath) return _worldPath; const p = new Path2D(), k = BW / 360, y0 = (BH - 145 * k) / 2;
  const X = lon => (lon + 180) * k, Y = lat => y0 + (85 - lat) * k;
  /* rings that cross the date line are unwrapped, then drawn again one world-width left and right, clipped to the map */
  for (const f of worldFC().features) { const g = f.geometry; if (!g) continue; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (const poly of polys) for (const ring of poly) { let prev = null, off = 0; ring.forEach(([lo, la], i) => { if (prev != null) { if (lo + off - prev > 180) off -= 360; else if (lo + off - prev < -180) off += 360; } const L = lo + off; prev = L; i ? p.lineTo(X(L), Y(Math.max(-62, la))) : p.moveTo(X(L), Y(Math.max(-62, la))); }); p.closePath(); } }
  return (_worldPath = { p, X, Y, top: y0, h: 147 * k });
}
function wrapLines(ctx, text, maxW) {
  const out = []; String(text || '').split('\n').forEach(par => { let line = ''; par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); out.push(line); }); return out;
}
function strokePath(ctx, p) {
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  if (p.length < 3) p.slice(1).forEach(q => ctx.lineTo(q[0], q[1]));
  else { for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]); }
}
function arrowHead(ctx, p, w) {
  const L = w * 3.6 + 10, end = p[p.length - 1]; let k = p.length - 2, back = p[Math.max(0, k)];
  while (k > 0 && Math.hypot(end[0] - back[0], end[1] - back[1]) < L) back = p[--k];
  const a = Math.atan2(end[1] - back[1], end[0] - back[0]);
  ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(end[0], end[1]);
  ctx.lineTo(end[0] - Math.cos(a - .45) * L, end[1] - Math.sin(a - .45) * L); ctx.lineTo(end[0] - Math.cos(a + .45) * L, end[1] - Math.sin(a + .45) * L); ctx.closePath(); ctx.fill();
  return [end[0] - Math.cos(a) * L * .6, end[1] - Math.sin(a) * L * .6];
}
const IMG_CACHE = new Map();
function boardImage(id, redraw) {
  if (IMG_CACHE.has(id)) return IMG_CACHE.get(id).img;
  const rec = { img: null }; IMG_CACHE.set(id, rec);
  FileDB.get(id).then(f => { if (!f) return; const im = new Image(); im.onload = () => { rec.img = im; redraw(); }; im.src = URL.createObjectURL(f.blob); });
  return null;
}
/* draws one board item; also used by the drawing layer over the whole stage */
function drawStroke(ctx, s, dark, redraw) {
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shadow = () => { if (dark) { ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 6; } };
  if (s.t === 'text') {
    ctx.font = `600 ${s.w}px ${CANVAS_FONT}`; ctx.textBaseline = 'middle'; shadow();
    const ls = String(s.s || '').split('\n'); s._w = Math.max(...ls.map(l => ctx.measureText(l).width)); s._h = ls.length * s.w * 1.2;
    ls.forEach((ln, i) => ctx.fillText(ln, s.p[0][0], s.p[0][1] + i * s.w * 1.2)); ctx.restore(); return;
  }
  if (s.t === 'note') {
    const [x, y] = s.p[0], W = s.W || 300; ctx.font = `600 30px ${CANVAS_FONT}`; const lines = wrapLines(ctx, s.s, W - 40); const H = Math.max(s.H || 200, lines.length * 38 + 44); s._h = H;
    ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = s.c === '#1c1c1e' ? '#3a3a3c' : mix(s.c, .55);
    ctx.beginPath(); ctx.roundRect(x, y, W, H, 14); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = s.c === '#1c1c1e' ? '#fff' : '#1c1c1e'; ctx.textBaseline = 'top'; lines.forEach((l, i) => ctx.fillText(l, x + 20, y + 22 + i * 38)); ctx.restore(); return;
  }
  if (s.t === 'img') {
    const im = boardImage(s.id, redraw || (() => { })), [x, y] = s.p[0];
    if (im) { ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 16; ctx.drawImage(im, x, y, s.W, s.H); }
    else { ctx.fillStyle = 'rgba(128,128,128,.15)'; ctx.fillRect(x, y, s.W, s.H); }
    ctx.restore(); return;
  }
  if (s.t === 'hl') { ctx.globalAlpha = dark ? .42 : .34; if (!dark) ctx.globalCompositeOperation = 'multiply'; ctx.lineCap = 'butt'; }
  if (s.d) ctx.setLineDash([s.w * 2.4, s.w * 2.2]);
  if (s.t !== 'hl') shadow();
  const p = s.p; if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w / 2, 0, 7); ctx.fill(); ctx.restore(); return; }
  if (s.t === 'rect' || s.t === 'ellipse') {
    const [a, b] = p, x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
    ctx.beginPath(); if (s.t === 'rect') ctx.roundRect(x, y, w, h, Math.min(10, w / 4, h / 4)); else ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7);
    if (s.f) { ctx.save(); ctx.globalAlpha = .22; ctx.fill(); ctx.restore(); } ctx.stroke(); ctx.restore(); return;
  }
  if (s.t === 'arrow' || s.t === 'sarrow') { const pts = s.t === 'sarrow' ? [p[0], p[p.length - 1]] : p; ctx.save(); const cut = arrowHead(ctx, pts, s.w); ctx.restore(); if (s.d) ctx.setLineDash([s.w * 2.4, s.w * 2.2]); strokePath(ctx, [...pts.slice(0, -1), cut]); ctx.stroke(); }
  else if (s.t === 'line') { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.stroke(); }
  else { strokePath(ctx, p); ctx.stroke(); }
  ctx.restore();
}
function distSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((px - a[0]) * dx + (py - a[1]) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
function itemBox(s) {
  if (s.t === 'text') return [s.p[0][0], s.p[0][1] - s.w * .6, s._w || String(s.s).length * s.w * .55, s._h || s.w * 1.2];
  if (s.t === 'note') return [s.p[0][0], s.p[0][1], s.W || 300, s._h || s.H || 200];
  if (s.t === 'img') return [s.p[0][0], s.p[0][1], s.W, s.H];
  const xs = s.p.map(q => q[0]), ys = s.p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}
function hitItem(s, v, R = 12) {
  if (['text', 'note', 'img', 'rect'].includes(s.t)) { const [x, y, w, h] = itemBox(s); return v[0] > x - R && v[0] < x + w + R && v[1] > y - R && v[1] < y + h + R; }
  if (s.t === 'ellipse') { const [x, y, w, h] = itemBox(s); const dx = (v[0] - x - w / 2) / (w / 2 + R), dy = (v[1] - y - h / 2) / (h / 2 + R); return dx * dx + dy * dy <= 1; }
  const p = s.t === 'sarrow' || s.t === 'line' ? [s.p[0], s.p[s.p.length - 1]] : s.p;
  for (let k = 0; k < p.length; k++) if (distSeg(v[0], v[1], p[k], p[Math.min(k + 1, p.length - 1)]) < R + s.w / 2) return true;
  return false;
}

VIEWS.board = class {
  constructor(host, st) {
    this.type = 'board'; this.host = host; this.st = this.norm(st); this.undoS = []; this.cur = null; this.dash = false; this.size = 1; this.fill = false; this.shape = 'sarrow'; this.sel = -1;
    this.tool = this.st.bg === 'pitch' ? 'select' : 'pen';
    this.wrap = el('<div class="board"><canvas></canvas></div>'); this.cv = $('canvas', this.wrap); this.ctx = this.cv.getContext('2d');
    this.bgc = document.createElement('canvas');
    host.body.append(this.wrap);
    this.bindPointer(); this.buildToolbar();
    this.ro = new ResizeObserver(() => { if (!settling()) this.fit(); }); this.ro.observe(this.wrap);
    this.onSettled = () => this.fit(); addEventListener('stage-settled', this.onSettled);
    this.fit();
  }
  norm(st) {
    const s = Object.assign({ type: 'board', bg: 'white', strokes: [], formA: '4-3-3', formB: '4-4-2', show: 'both' }, st);
    if (!BOARD_BGS[s.bg]) s.bg = 'white';
    if (s.bg === 'pitch') { s.teams = s.teams || { a: formation(s.formA, 'a'), b: formation(s.formB, 'b') }; s.ball = s.ball || [52.5, 34]; }
    return s;
  }
  dark() { return !!BOARD_BGS[this.st.bg]?.dark; }
  fit() {
    const r = this.wrap.getBoundingClientRect(); if (!r.width || !r.height) return;
    const d = devicePixelRatio || 1; this.d = d; this.W = r.width; this.H = r.height;
    this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    this.s = Math.min(r.width / BW, r.height / BH); this.ox = (r.width - BW * this.s) / 2; this.oy = (r.height - BH * this.s) / 2;
    this.paintBg(); this.draw();
  }
  toV(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left - this.ox) / this.s, (e.clientY - r.top - this.oy) / this.s]; }
  /* the background is drawn once per size into its own canvas, then copied each frame */
  paintBg() {
    const b = this.bgc, c = b.getContext('2d'), bg = BOARD_BGS[this.st.bg]; if (!this.s) return;
    b.width = this.cv.width; b.height = this.cv.height;
    c.setTransform(this.d, 0, 0, this.d, 0, 0); c.fillStyle = this.st.bg === 'pitch' && Theme.dark() ? '#1a4b2c' : bg.fill; c.fillRect(0, 0, this.W, this.H);
    c.translate(this.ox, this.oy); c.scale(this.s, this.s);
    const span = (step, f) => { for (let x = -Math.ceil(this.ox / this.s / step) * step; x <= BW + this.ox / this.s; x += step) f(x); };
    const T = this.st.bg;
    if (T === 'grid') { c.strokeStyle = '#e3e3e8'; c.lineWidth = 1.2; c.beginPath(); span(50, x => { c.moveTo(x, -2000); c.lineTo(x, 3000); }); for (let y = -1000; y <= 2000; y += 50) { c.moveTo(-3000, y); c.lineTo(4600, y); } c.stroke(); }
    if (T === 'dots' || T === 'dark') { c.fillStyle = T === 'dark' ? '#3a3a3c' : '#c7c7cc'; for (let y = -1000; y <= 2000; y += 40) span(40, x => { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }); }
    if (T === 'lined') { c.strokeStyle = '#d6e4f0'; c.lineWidth = 1.5; c.beginPath(); for (let y = 140; y <= 2000; y += 56) { c.moveTo(-3000, y); c.lineTo(4600, y); } c.stroke(); c.strokeStyle = '#f2b8b5'; c.beginPath(); c.moveTo(110, -2000); c.lineTo(110, 3000); c.stroke(); }
    if (T === 'world') {
      const w = worldPath(); c.strokeStyle = 'rgba(120,150,180,.25)'; c.lineWidth = 1; c.beginPath();
      for (let lo = -180; lo <= 180; lo += 30) { c.moveTo(w.X(lo), w.Y(85)); c.lineTo(w.X(lo), w.Y(-62)); } for (let la = -60; la <= 80; la += 20) { c.moveTo(w.X(-180), w.Y(la)); c.lineTo(w.X(180), w.Y(la)); } c.stroke();
      c.save(); c.beginPath(); c.rect(0, w.top, BW, w.h); c.clip();
      for (const dx of [-BW, 0, BW]) { c.save(); c.translate(dx, 0); c.fillStyle = '#fbfaf6'; c.fill(w.p); c.strokeStyle = '#aaa293'; c.lineWidth = 1.1; c.stroke(w.p); c.restore(); }
      c.restore();
    }
    if (T === 'timeline') {
      c.strokeStyle = '#1c1c1e'; c.fillStyle = '#1c1c1e'; c.lineWidth = 5; c.beginPath(); c.moveTo(90, 560); c.lineTo(1490, 560); c.stroke();
      c.beginPath(); c.moveTo(1515, 560); c.lineTo(1485, 545); c.lineTo(1485, 575); c.closePath(); c.fill();
      for (let i = 0; i <= 10; i++) { const x = 130 + i * 134; c.beginPath(); c.arc(x, 560, 8, 0, 7); c.fill(); }
      c.strokeStyle = '#e5e5ea'; c.lineWidth = 1.5; c.setLineDash([6, 8]); c.beginPath(); for (let i = 0; i <= 10; i++) { const x = 130 + i * 134; c.moveTo(x, 120); c.lineTo(x, 540); c.moveTo(x, 580); c.lineTo(x, 900); } c.stroke(); c.setLineDash([]);
    }
    if (T === 'pitch') this.drawPitch(c);
  }
  draw() {
    const c = this.ctx; if (!this.s) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.bgc, 0, 0);
    c.setTransform(this.d, 0, 0, this.d, 0, 0); c.translate(this.ox, this.oy); c.scale(this.s, this.s);
    const dk = this.dark(), rd = () => this.draw();
    this.st.strokes.forEach(s => drawStroke(c, s, dk, rd));
    if (this.cur) drawStroke(c, this.cur, dk, rd);
    if (this.st.bg === 'pitch') this.drawTokens(c);
    const s = this.st.strokes[this.sel];
    if (s && this.tool === 'select') {
      const [x, y, w, h] = itemBox(s); c.save(); c.strokeStyle = '#0a84ff'; c.lineWidth = 2 / this.s * 1.2; c.setLineDash([8, 6]); c.strokeRect(x - 10, y - 10, w + 20, h + 20); c.setLineDash([]);
      if (this.resizable(s)) { const [hx, hy] = this.handle(s); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 11, 0, 7); c.fill(); c.stroke(); }
      c.restore();
    }
  }
  resizable(s) { return ['img', 'rect', 'ellipse', 'line', 'sarrow', 'note'].includes(s.t); }
  handle(s) { if (s.t === 'line' || s.t === 'sarrow') return s.p[1]; const [x, y, w, h] = itemBox(s); return [x + w + 10, y + h + 10]; }
  drawPitch(c) {
    const X = m => PX0 + m * PS, Y = m => PY0 + m * PS;
    const dk = Theme.dark(); /* dark: a night pitch, calmer on a dark stage */
    for (let i = -20; i < 34; i++) { c.fillStyle = dk ? (i % 2 ? '#184528' : '#1c4f2e') : (i % 2 ? '#2c8748' : '#329651'); c.fillRect(X(i * 7.5), -1200, 7.5 * PS + .5, 3400); }
    c.strokeStyle = dk ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.88)'; c.lineWidth = 3.2; c.fillStyle = dk ? 'rgba(255,255,255,.66)' : 'rgba(255,255,255,.9)';
    const R = (x, y, w, h) => c.strokeRect(X(x), Y(y), w * PS, h * PS);
    R(0, 0, 105, 68); c.beginPath(); c.moveTo(X(52.5), Y(0)); c.lineTo(X(52.5), Y(68)); c.stroke();
    c.beginPath(); c.arc(X(52.5), Y(34), 9.15 * PS, 0, 7); c.stroke();
    [[52.5, 34], [11, 34], [94, 34]].forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), 4.5, 0, 7); c.fill(); });
    R(0, 13.84, 16.5, 40.32); R(105 - 16.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(105 - 5.5, 24.84, 5.5, 18.32);
    const t = Math.acos(5.5 / 9.15);
    c.beginPath(); c.arc(X(11), Y(34), 9.15 * PS, -t, t); c.stroke(); c.beginPath(); c.arc(X(94), Y(34), 9.15 * PS, Math.PI - t, Math.PI + t); c.stroke();
    [[0, 0, 0, Math.PI / 2], [105, 0, Math.PI / 2, Math.PI], [105, 68, Math.PI, Math.PI * 1.5], [0, 68, Math.PI * 1.5, Math.PI * 2]].forEach(([x, y, a, b]) => { c.beginPath(); c.arc(X(x), Y(y), 1 * PS, a, b); c.stroke(); });
    c.lineWidth = 2.4; R(-2, 30.34, 2, 7.32); R(105, 30.34, 2, 7.32);
  }
  drawTokens(c) {
    const r = 1.85 * PS, sh = this.st.show;
    const team = (k) => (this.st.teams[k] || []).forEach(([x, y, n]) => {
      const [vx, vy] = m2v(x, y);
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.beginPath(); c.arc(vx, vy, r, 0, 7); c.fillStyle = TEAM[k]; c.fill(); c.restore();
      c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(vx, vy, r, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.font = `700 ${Math.round(r * .95)}px ${CANVAS_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, vx, vy + 1);
    });
    if (sh === 'both' || sh === 'a') team('a'); if (sh === 'both' || sh === 'b') team('b');
    if (this.st.ball) { const [bx, by] = m2v(...this.st.ball); c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.beginPath(); c.arc(bx, by, .95 * PS, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); c.lineWidth = 2; c.strokeStyle = '#1c1c1e'; c.beginPath(); c.arc(bx, by, .95 * PS, 0, 7); c.stroke(); c.beginPath(); c.arc(bx, by, .38 * PS, 0, 7); c.fillStyle = '#1c1c1e'; c.fill(); }
    c.textAlign = 'start';
  }
  hitToken(v) {
    if (this.st.bg !== 'pitch') return null; const r = 1.85 * PS * 1.25, sh = this.st.show;
    if (this.st.ball) { const [bx, by] = m2v(...this.st.ball); if (Math.hypot(v[0] - bx, v[1] - by) < .95 * PS * 1.6) return { ball: true }; }
    for (const k of ['b', 'a']) { if (!(sh === 'both' || sh === k)) continue; const T = this.st.teams[k]; for (let i = T.length - 1; i >= 0; i--) { const [x, y] = m2v(T[i][0], T[i][1]); if (Math.hypot(v[0] - x, v[1] - y) < r) return { k, i }; } }
    return null;
  }
  hitIndex(v) { for (let i = this.st.strokes.length - 1; i >= 0; i--) if (hitItem(this.st.strokes[i], v, 12 / Math.max(this.s, .4))) return i; return -1; }
  inkWidth(kind) { return WIDTH[kind][this.size]; }
  bindPointer() {
    const cv = this.cv; let drag = null;
    const R = n => Math.round(n * 10) / 10;
    cv.addEventListener('pointerdown', e => {
      if (e.button > 0) return; e.preventDefault(); const v = this.toV(e); this.commitText();
      if (this.tool === 'select') {
        const sel = this.st.strokes[this.sel];
        if (sel && this.resizable(sel)) { const [hx, hy] = this.handle(sel); if (Math.hypot(v[0] - hx, v[1] - hy) < 22 / Math.max(this.s, .4)) { cv.setPointerCapture(e.pointerId); drag = { resize: true, i: this.sel, prev: clone(sel), v0: v }; return; } }
        const h = this.hitToken(v);
        if (h) { cv.setPointerCapture(e.pointerId); drag = { h, from: h.ball ? [...this.st.ball] : [...this.st.teams[h.k][h.i]] }; this.wrap.style.cursor = 'grabbing'; return; }
        const i = this.hitIndex(v); this.sel = i; this.draw(); this.syncToolbar();
        if (i >= 0) { cv.setPointerCapture(e.pointerId); drag = { i, v0: v, prev: clone(this.st.strokes[i].p) }; this.wrap.style.cursor = 'grabbing'; }
        return;
      }
      if (this.tool === 'text') return this.startText(v);
      if (this.tool === 'note') return this.startNote(v);
      cv.setPointerCapture(e.pointerId);
      if (this.tool === 'eraser') { this.erasing = true; this.eraseAt(v); return; }
      const q = v.map(R), kind = this.tool === 'shape' ? this.shape : this.tool;
      const w = kind === 'pen' ? this.inkWidth('pen') : kind === 'hl' ? this.inkWidth('hl') : this.inkWidth('shape');
      this.cur = { t: kind, c: App.color, w, p: [q] };
      if (kind === 'arrow' || kind === 'sarrow' || kind === 'line') this.cur.d = this.dash;
      if (kind === 'rect' || kind === 'ellipse') this.cur.f = this.fill;
      if (['line', 'sarrow', 'rect', 'ellipse'].includes(kind)) this.cur.p.push([...q]);
      this.draw();
    });
    cv.addEventListener('pointermove', e => {
      const v = this.toV(e);
      if (drag?.resize) {
        const s = this.st.strokes[drag.i];
        if (s.t === 'img') { const ar = drag.prev.H / drag.prev.W; s.W = Math.max(60, drag.prev.W + v[0] - drag.v0[0]); s.H = s.W * ar; }
        else if (s.t === 'note') { s.W = Math.max(160, drag.prev.W + v[0] - drag.v0[0]); s.H = Math.max(120, (drag.prev.H || 200) + v[1] - drag.v0[1]); }
        else s.p[1] = [drag.prev.p[1][0] + v[0] - drag.v0[0], drag.prev.p[1][1] + v[1] - drag.v0[1]];
        this.draw(); return;
      }
      if (drag?.h) { const m = v2m(...v); const p = [clamp(m[0], -4, 109), clamp(m[1], -4, 72)]; if (drag.h.ball) this.st.ball = p; else { const T = this.st.teams[drag.h.k][drag.h.i]; T[0] = p[0]; T[1] = p[1]; } this.draw(); return; }
      if (drag) { const dx = v[0] - drag.v0[0], dy = v[1] - drag.v0[1]; this.st.strokes[drag.i].p = drag.prev.map(([x, y]) => [R(x + dx), R(y + dy)]); this.draw(); return; }
      if (this.erasing) return this.eraseAt(v);
      if (!this.cur) { if (this.tool === 'select') cv.style.cursor = this.hitToken(v) || this.hitIndex(v) >= 0 ? 'grab' : 'default'; return; }
      const p = this.cur.p;
      if (['line', 'sarrow', 'rect', 'ellipse'].includes(this.cur.t)) { let q = v.map(R); if (e.shiftKey && (this.cur.t === 'rect' || this.cur.t === 'ellipse')) { const d = Math.max(Math.abs(q[0] - p[0][0]), Math.abs(q[1] - p[0][1])); q = [p[0][0] + Math.sign(q[0] - p[0][0]) * d, p[0][1] + Math.sign(q[1] - p[0][1]) * d]; } p[1] = q; this.draw(); return; }
      const l = p[p.length - 1]; if (Math.hypot(v[0] - l[0], v[1] - l[1]) < 2.5) return;
      p.push(v.map(R)); this.draw();
    });
    const end = () => {
      if (drag) {
        if (drag.resize) this.undoS.push({ k: 'replace', i: drag.i, prev: drag.prev });
        else if (drag.h) this.undoS.push({ k: 'move', h: drag.h, from: drag.from });
        else if (JSON.stringify(drag.prev) !== JSON.stringify(this.st.strokes[drag.i].p)) this.undoS.push({ k: 'imove', i: drag.i, prev: drag.prev });
        drag = null; this.wrap.style.cursor = ''; this.host.changed(); return;
      }
      if (this.erasing) { this.erasing = false; this.host.changed(); return; }
      if (this.cur) {
        const c = this.cur, tiny = c.p.length > 1 && ['line', 'sarrow', 'rect', 'ellipse'].includes(c.t) && Math.hypot(c.p[1][0] - c.p[0][0], c.p[1][1] - c.p[0][1]) < 6;
        if (!tiny) { this.st.strokes.push(c); this.undoS.push({ k: 'add' }); }
        this.cur = null; this.draw(); this.host.changed();
      }
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('dblclick', e => { const v = this.toV(e), i = this.hitIndex(v), s = this.st.strokes[i]; if (s && (s.t === 'text' || s.t === 'note')) this.editItem(i); });
  }
  eraseAt(v) {
    let hit = false;
    for (let i = this.st.strokes.length - 1; i >= 0; i--) if (hitItem(this.st.strokes[i], v, 16)) { this.undoS.push({ k: 'del', i, s: this.st.strokes[i] }); this.st.strokes.splice(i, 1); hit = true; }
    if (hit) { this.sel = -1; this.draw(); }
  }
  textBox(v, opts) {
    const inp = el('<textarea class="board-text" rows="1" spellcheck="false"></textarea>');
    const fs = opts.size * this.s, x = v[0] * this.s + this.ox, y = v[1] * this.s + this.oy;
    Object.assign(inp.style, { left: (x - 6) + 'px', top: (opts.note ? y + 14 * this.s : y - fs * .7) + 'px', font: `600 ${fs}px ${CANVAS_FONT}`, color: opts.color, width: (opts.width ? opts.width * this.s : Math.max(160, this.W - x - 20)) + 'px', minHeight: (fs * 1.4) + 'px' });
    if (opts.note) { inp.style.background = 'transparent'; inp.style.outline = '2px solid #0a84ff'; inp.style.height = ((opts.height || 200) * this.s - 20 * this.s) + 'px'; }
    inp.value = opts.value || ''; this.wrap.append(inp); inp.focus();
    inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter' && !ev.shiftKey && !opts.note) { ev.preventDefault(); this.commitText(); } if (ev.key === 'Escape' || (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey))) { ev.preventDefault(); this.commitText(); } });
    inp.addEventListener('blur', () => this.commitText());
    return inp;
  }
  startText(v) { const inp = this.textBox(v, { size: this.inkWidth('text'), color: App.color === '#ffffff' ? '#111' : App.color }); this.textInp = { inp, make: s => ({ t: 'text', c: App.color, w: this.inkWidth('text'), s, p: [v] }) }; }
  startNote(v) {
    const item = { t: 'note', c: App.color, s: '', p: [[v[0] - 20, v[1] - 20]], W: 300, H: 200 };
    this.st.strokes.push(item); this.draw(); const i = this.st.strokes.length - 1;
    const inp = this.textBox(item.p[0], { size: 30, color: '#1c1c1e', note: true, width: 300 - 20, height: 200 });
    this.textInp = { inp, note: i, isNew: true };
  }
  editItem(i) {
    const s = this.st.strokes[i]; this.commitText();
    const inp = this.textBox(s.t === 'note' ? s.p[0] : s.p[0], s.t === 'note' ? { size: 30, color: s.c === '#1c1c1e' ? '#fff' : '#1c1c1e', note: true, width: (s.W || 300) - 20, height: s._h || 200, value: s.s } : { size: s.w, color: s.c === '#ffffff' ? '#111' : s.c, value: s.s });
    this.textInp = { inp, edit: i, prev: s.s }; s._hide = s.s; s.s = ''; this.draw();
  }
  commitText() {
    const t = this.textInp; if (!t) return; this.textInp = null; const s = t.inp.value.trim(); t.inp.remove();
    if (t.edit != null) { const it = this.st.strokes[t.edit]; delete it._hide; if (s) { it.s = s; this.undoS.push({ k: 'text', i: t.edit, prev: t.prev }); } else { this.undoS.push({ k: 'del', i: t.edit, s: { ...it, s: t.prev } }); this.st.strokes.splice(t.edit, 1); } }
    else if (t.note != null) { if (s) { this.st.strokes[t.note].s = s; this.undoS.push({ k: 'add' }); this.tool = 'select'; this.sel = t.note; this.syncToolbar(); } else this.st.strokes.splice(t.note, 1); }
    else if (s) { this.st.strokes.push(t.make(s)); this.undoS.push({ k: 'add' }); }
    this.draw(); this.host.changed();
  }
  async addImage(blobOrRec, at) {
    const rec = blobOrRec.id ? blobOrRec : (await addFiles([blobOrRec]))[0]; if (!rec) return;
    const url = URL.createObjectURL(rec.blob), im = new Image();
    im.onload = () => {
      const sc = Math.min(800 / im.width, 600 / im.height, 1), W = Math.round(im.width * sc), H = Math.round(im.height * sc);
      const [cx, cy] = at || [BW / 2, BH / 2]; IMG_CACHE.set(rec.id, { img: im });
      this.st.strokes.push({ t: 'img', id: rec.id, p: [[Math.round(cx - W / 2), Math.round(cy - H / 2)]], W, H }); this.undoS.push({ k: 'add' });
      this.tool = 'select'; this.sel = this.st.strokes.length - 1; this.syncToolbar(); this.draw(); this.host.changed();
    };
    im.src = url;
  }
  deleteSel() { const i = this.sel; if (i < 0 || !this.st.strokes[i]) return false; this.undoS.push({ k: 'del', i, s: this.st.strokes[i] }); this.st.strokes.splice(i, 1); this.sel = -1; this.draw(); this.syncToolbar(); this.host.changed(); return true; }
  undo() {
    const u = this.undoS.pop(); if (!u) return toast('Nothing to undo');
    if (u.k === 'add') this.st.strokes.pop();
    if (u.k === 'del') this.st.strokes.splice(u.i, 0, u.s);
    if (u.k === 'clear') this.st.strokes = u.strokes;
    if (u.k === 'imove') this.st.strokes[u.i].p = u.prev;
    if (u.k === 'replace') this.st.strokes[u.i] = u.prev;
    if (u.k === 'text') this.st.strokes[u.i].s = u.prev;
    if (u.k === 'move') { if (u.h.ball) this.st.ball = u.from; else this.st.teams[u.h.k][u.h.i] = u.from; }
    if (u.k === 'form') { this.st.teams[u.team] = u.prev; this.st['form' + u.team.toUpperCase()] = u.name; }
    this.sel = -1; this.draw(); this.syncToolbar(); this.host.changed();
  }
  setForm(team, name) {
    const prev = clone(this.st.teams[team]); this.undoS.push({ k: 'form', team, prev, name: this.st['form' + team.toUpperCase()] });
    this.st['form' + team.toUpperCase()] = name; const target = formation(name, team);
    const t0 = performance.now(), D = reduceMotion() ? 1 : 520;
    const step = t => { const f = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - f, 3); this.st.teams[team] = target.map((p, i) => [prev[i][0] + (p[0] - prev[i][0]) * e, prev[i][1] + (p[1] - prev[i][1]) * e, p[2]]); this.draw(); if (f < 1) requestAnimationFrame(step); else { this.st.teams[team] = target; this.draw(); this.host.changed(); } };
    requestAnimationFrame(step); this.syncToolbar();
  }
  setBg(bg) {
    this.st.bg = bg; this.st = this.norm(this.st);
    if (this.dark() && App.color === '#1c1c1e') App.color = '#ffffff'; if (!this.dark() && App.color === '#ffffff') App.color = '#1c1c1e';
    if (bg === 'pitch') this.tool = 'select';
    this.paintBg(); this.draw(); this.syncToolbar(); this.host.changed();
  }
  setTool(t) { this.commitText(); this.tool = t; if (t !== 'select') this.sel = -1; this.syncToolbar(); this.draw(); }
  buildToolbar() {
    const tb = el(`<div class="tb mid glass chrome">
      <button class="tb-txt" data-a="bg" title="Background">${icon('layers')}<span></span></button>
      <button class="tb-txt" data-a="teams">${icon('pitch')}<span>Teams</span></button>
      <span class="sep"></span>
      <button class="ib" data-t="select" title="Select and move (V)">${icon('cursor')}</button>
      <button class="ib" data-t="pen" title="Pen (P)">${icon('pen')}</button>
      <button class="ib nb" data-t="hl" title="Highlighter (H)">${icon('hl')}</button>
      <button class="ib" data-t="shape" title="Shapes: line, arrows, rectangle, circle (A)"></button>
      <button class="ib" data-t="text" title="Text (T)">${icon('text')}</button>
      <button class="ib nb" data-t="note" title="Sticky note (N)">${icon('sticky')}</button>
      <button class="ib" data-t="eraser" title="Eraser (E)">${icon('eraser')}</button>
      <span class="sep"></span>
      <button class="ib" data-a="size" title="Thickness"><i class="szdot"></i></button>
      <button class="ib" data-a="fill" title="Filled shapes">${icon('fill')}</button>
      <button class="ib" data-a="dash" title="Dashed lines">${icon('dash')}</button>
      <span class="grp sws"></span><button class="sw cbtn" data-a="color" title="Colour"><i></i></button>
      <span class="sep"></span>
      <button class="ib nb" data-a="pic" title="Insert a picture">${icon('photo')}</button>
      <button class="ib" data-a="undo" title="Undo (${MOD}Z)">${icon('undo')}</button>
      <button class="ib" data-a="clear" title="Clear">${icon('trash')}</button>
    </div>`);
    COLORS.forEach(c => { const b = el(`<button class="sw" data-c="${c}" style="--c:${c}" aria-label="${COLOR_NAMES[c]}"><i></i></button>`); b.onclick = () => { App.color = c; this.recolorSel(); if (this.tool === 'eraser') this.tool = 'pen'; this.syncToolbar(); }; $('.sws', tb).append(b); });
    tb.addEventListener('click', e => {
      const t = e.target.closest('[data-t]');
      if (t) { if (t.dataset.t === 'shape' && this.tool === 'shape') return this.shapeMenu(t); return this.setTool(t.dataset.t); }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'bg') Menu.open(b, Object.entries(BOARD_BGS).map(([k, v]) => ({ id: k, text: v.name, icon: k === 'pitch' ? 'pitch' : k === 'world' ? 'globe' : k === 'timeline' ? 'timeline' : 'board', on: k === this.st.bg })), id => this.setBg(id), { up: true });
      if (a === 'teams') {
        const F = Object.keys(FORMS), items = [{ label: 'Blue team' }, ...F.map(f => ({ id: 'a:' + f, text: f, on: this.st.formA === f })), '-', { label: 'Red team' }, ...F.map(f => ({ id: 'b:' + f, text: f, on: this.st.formB === f })), '-', { label: 'Show' }, ...[['both', 'Both teams'], ['a', 'Blue only'], ['b', 'Red only'], ['none', 'No players']].map(([k, n]) => ({ id: 's:' + k, text: n, on: this.st.show === k })), '-', { id: 'reset', text: 'Reset positions and ball', icon: 'undo' }];
        Menu.open(b, items, id => {
          const [k, v] = id.split(':');
          if (k === 'a' || k === 'b') this.setForm(k, v);
          if (k === 's') { this.st.show = v; this.draw(); this.host.changed(); }
          if (id === 'reset') { this.setForm('a', this.st.formA); this.setForm('b', this.st.formB); this.st.ball = [52.5, 34]; }
          this.syncToolbar();
        }, { up: true });
      }
      if (a === 'size') { this.size = (this.size + 1) % 3; this.syncToolbar(); }
      if (a === 'fill') { this.fill = !this.fill; const s = this.st.strokes[this.sel]; if (s && (s.t === 'rect' || s.t === 'ellipse')) { s.f = this.fill; this.draw(); this.host.changed(); } this.syncToolbar(); }
      if (a === 'dash') { this.dash = !this.dash; const s = this.st.strokes[this.sel]; if (s && ['arrow', 'sarrow', 'line'].includes(s.t)) { s.d = this.dash; this.draw(); this.host.changed(); } this.syncToolbar(); }
      if (a === 'color') colorMenu(b, COLORS, () => { this.recolorSel(); if (this.tool === 'eraser') this.tool = 'pen'; this.syncToolbar(); });
      if (a === 'pic') { const i = $('#fileIn'); i.value = ''; i.accept = 'image/*'; i.onchange = async () => { i.accept = FILE_ACCEPT; for (const f of i.files) await this.addImage(f); }; i.click(); }
      if (a === 'undo') this.undo();
      if (a === 'clear') {
        if (this.tool === 'select' && this.deleteSel()) return;
        if (!this.st.strokes.length) return; this.undoS.push({ k: 'clear', strokes: this.st.strokes }); this.st.strokes = []; this.sel = -1; this.draw(); this.host.changed(); toast(tx('Cleared · ⌘Z to undo'));
      }
    });
    this.tb = tb; this.host.body.append(tb); this.syncToolbar();
  }
  shapeMenu(btn) { Menu.open(btn, Object.entries(SHAPES).map(([k, v]) => ({ id: k, text: v.name, icon: v.icon, on: k === this.shape })), id => { this.shape = id; this.setTool('shape'); }, { up: true }); }
  recolorSel() { const s = this.st.strokes[this.sel]; if (s && this.tool === 'select' && s.t !== 'img') { this.undoS.push({ k: 'replace', i: this.sel, prev: clone(s) }); s.c = App.color; this.draw(); this.host.changed(); } }
  syncToolbar() {
    const tb = this.tb, p = this.st.bg === 'pitch', q = a => $(`[data-a=${a}]`, tb);
    $('span', q('bg')).textContent = BOARD_BGS[this.st.bg]?.name || 'Board';
    q('teams').hidden = !p;
    $('[data-t=shape]', tb).innerHTML = icon(SHAPES[this.shape].icon) + '<i class="more"></i>';
    $$('[data-t]', tb).forEach(b => b.classList.toggle('on', b.dataset.t === this.tool));
    const kind = this.tool === 'shape' ? this.shape : this.tool, sel = this.st.strokes[this.sel];
    q('fill').hidden = !((this.tool === 'shape' && (kind === 'rect' || kind === 'ellipse')) || (this.tool === 'select' && sel && (sel.t === 'rect' || sel.t === 'ellipse'))); q('fill').classList.toggle('on', this.fill);
    q('dash').hidden = !((this.tool === 'shape' && ['arrow', 'sarrow', 'line'].includes(kind)) || (this.tool === 'select' && sel && ['arrow', 'sarrow', 'line'].includes(sel.t))); q('dash').classList.toggle('on', this.dash);
    q('size').hidden = ['select', 'eraser', 'note'].includes(this.tool); $('.szdot', tb).style.setProperty('--sz', [6, 10, 15][this.size] + 'px');
    q('clear').title = this.tool === 'select' && sel ? 'Delete the selected item (Delete)' : 'Clear the board';
    $$('.sw', tb).forEach(s => s.classList.toggle('on', s.dataset.c === App.color)); q('color').style.setProperty('--c', App.color);
    this.wrap.classList.toggle('erase', this.tool === 'eraser'); this.wrap.classList.toggle('draw', !['select', 'eraser'].includes(this.tool));
  }
  key(e) {
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'z') { this.undo(); return true; }
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    if ((k === 'delete' || k === 'backspace') && this.tool === 'select') return this.deleteSel();
    if (k === 'escape' && this.sel >= 0) { this.sel = -1; this.draw(); this.syncToolbar(); return true; }
    const map = { v: 'select', p: 'pen', h: 'hl', t: 'text', n: 'note', e: 'eraser' };
    if (map[k]) { this.setTool(map[k]); return true; }
    if (k === 'r' || k === 'x' || k === 'a') { this.shape = { r: 'rect', x: 'ellipse', a: 'sarrow' }[k]; this.setTool('shape'); return true; }
    return false;
  }
  apply(st) { this.commitText(); this.st = this.norm(st); this.undoS = []; this.sel = -1; this.tool = this.st.bg === 'pitch' ? 'select' : 'pen'; this.syncToolbar(); this.paintBg(); this.draw(); }
  serialize() { this.commitText(); const s = clone(this.st); s.strokes.forEach(it => { delete it._w; delete it._h; delete it._hide; }); if (s.teams) ['a', 'b'].forEach(k => s.teams[k] = s.teams[k].map(([x, y, n]) => [+x.toFixed(1), +y.toFixed(1), n])); return s; }
  title() { return tx(this.st.bg === 'pitch' ? 'Football pitch' : this.st.bg === 'world' ? 'World sketch' : this.st.bg === 'timeline' ? 'Timeline' : 'Whiteboard'); }
  destroy() { this.ro.disconnect(); removeEventListener('stage-settled', this.onSettled); }
};

/* 50-file.js */
/* ---------- files pane: PDFs (slide by slide), images, video ---------- */
const PDFJS_URL = 'vendor/pdf.min.js';
const PDFJS_WORKER = new URL('vendor/pdf.worker.min.js', location.href).href;
let pdfjsP = null;
function pdfjs() {
  if (!pdfjsP) pdfjsP = (window.pdfjsLib ? Promise.resolve() : loadScript(PDFJS_URL)).then(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; return pdfjsLib; }).catch(e => { pdfjsP = null; throw e; });
  return pdfjsP;
}
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const KIND_ICON = { pdf: 'file', image: 'photo', video: 'play', audio: 'play', geo: 'mapl', other: 'file' };

VIEWS.file = class {
  constructor(host, st) {
    this.type = 'file'; this.host = host; this.st = Object.assign(defaultState('file'), st);
    this.el = el('<div class="file"></div>'); host.body.append(this.el); this.buildToolbar();
    this.ro = new ResizeObserver(debounce(() => { if (this.kind === 'pdf') this.renderPage(); }, 140)); this.ro.observe(this.el);
    this.load();
  }
  cleanup() { if (this.url) URL.revokeObjectURL(this.url); this.url = null; this.doc = null; this.rec = null; this.kind = null; this.el.innerHTML = ''; }
  async load() {
    this.cleanup(); const tok = this.tok = uid();
    if (!this.st.id) return this.picker();
    const rec = await FileDB.get(this.st.id); if (tok !== this.tok) return;
    if (!rec) return this.picker('That file is not in this browser’s library. Add it again below.');
    this.rec = rec; this.kind = fileKind(rec); this.url = URL.createObjectURL(rec.blob); this.host.changed();
    if (this.kind === 'pdf') {
      this.el.innerHTML = '<div class="pane-msg">Opening…</div>';
      try {
        const lib = await pdfjs(); const data = new Uint8Array(await rec.blob.arrayBuffer());
        this.doc = await lib.getDocument({ data }).promise; if (tok !== this.tok) return;
        this.st.page = clamp(this.st.page || 1, 1, this.doc.numPages); this.el.innerHTML = ''; await this.renderPage();
      } catch (e) { console.error(e); this.el.innerHTML = `<div class="pane-msg"><div><b>This PDF could not be opened</b>${window.pdfjsLib ? 'The file may be damaged or protected.' : 'The PDF viewer needs an internet connection the first time.'}</div></div>`; }
    } else if (this.kind === 'image') { const i = new Image(); i.src = this.url; i.alt = rec.name; this.el.append(i); }
    else if (this.kind === 'video') this.el.append(el(`<video controls playsinline src="${this.url}"></video>`));
    else if (this.kind === 'geo') { this.el.innerHTML = `<div class="pane-msg"><div><b>${tx('“{0}” is a map layer', esc(rec.name))}</b>Borders, routes and places from this file are drawn on a map panel.<div class="btns"><button class="btn blue" data-a="onmap">Show on a map</button></div></div></div>`; $('[data-a=onmap]', this.el).onclick = () => App.openFile(rec); }
    else if (this.kind === 'audio') this.el.append(el(`<audio controls src="${this.url}"></audio>`));
    else this.el.innerHTML = `<div class="pane-msg"><div><b>${tx('“{0}” can’t be shown here', esc(rec.name))}</b>For PowerPoint or Keynote, export the deck as a PDF (File → Export → PDF) and drop that in instead. Each slide becomes a page you can flip with the arrow keys.</div></div>`;
    this.syncToolbar();
  }
  async renderPage() {
    if (!this.doc) return; const n = this.st.page, tok = this.tok;
    const page = await this.doc.getPage(n); if (tok !== this.tok || n !== this.st.page) return;
    const W = this.el.clientWidth - 32, H = this.el.clientHeight - 32; if (W < 20 || H < 20) return;
    const vp1 = page.getViewport({ scale: 1 }), sc = Math.min(W / vp1.width, H / vp1.height), d = Math.min(devicePixelRatio || 1, 2.5);
    const vp = page.getViewport({ scale: sc * d }); const cv = document.createElement('canvas');
    cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height); cv.style.width = Math.floor(vp.width / d) + 'px'; cv.style.height = Math.floor(vp.height / d) + 'px';
    try { this.task?.cancel(); } catch (e) { }
    this.task = page.render({ canvasContext: cv.getContext('2d'), viewport: vp });
    try { await this.task.promise; } catch (e) { return; }
    if (tok !== this.tok || n !== this.st.page) return;
    this.el.querySelector('canvas')?.remove(); this.el.querySelector('.pane-msg')?.remove(); this.el.append(cv); this.syncToolbar();
  }
  go(n) { if (!this.doc) return false; const p = clamp(n, 1, this.doc.numPages); if (p === this.st.page) return false; this.st.page = p; this.renderPage(); this.host.changed(); return true; }
  async picker(note) {
    this.el.innerHTML = ''; const files = await FileDB.list();
    const z = el(`<div class="drop-zone">${icon('import')}<b>Drop a PDF, image or video here</b><span>${esc(note || 'Slides work best as a PDF. Files stay in this browser’s library.')}</span><div class="btns"><button class="btn blue" data-a="pick">Choose a file</button></div>${files.length ? '<div class="recent"><div class="lib-s"><h3>From your library</h3></div></div>' : ''}</div>`);
    $('svg', z).style.cssText = 'width:30px;height:30px;color:var(--ink-2)';
    files.slice(0, 6).forEach(f => { const r = el(`<div class="row">${icon(KIND_ICON[fileKind(f)])}<div class="nm"><b></b><small>${fmtSize(f.size)}</small></div></div>`); $('b', r).textContent = f.name; r.onclick = () => { this.st.id = f.id; this.st.page = 1; this.load(); }; $('.recent', z).append(r); });
    $('[data-a=pick]', z).onclick = () => pickFiles(recs => { if (recs[0]) { this.st.id = recs[0].id; this.st.page = 1; this.load(); } });
    this.el.append(z); this.syncToolbar();
  }
  buildToolbar() {
    const tb = el(`<div class="tb mid glass chrome"><span class="grp" data-g="pdf"><button class="ib" data-a="prev" title="Previous page">${icon('prev')}</button><span class="pg"></span><button class="ib" data-a="next" title="Next page">${icon('next')}</button><span class="sep"></span></span><button class="tb-txt" data-a="other">${icon('file')}<span>Other file</span></button></div>`);
    tb.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'prev') this.go(this.st.page - 1); if (a === 'next') this.go(this.st.page + 1); if (a === 'other') { this.st.id = null; this.load(); this.host.changed(); } });
    this.tb = tb; this.host.body.append(tb);
  }
  syncToolbar() { const g = $('[data-g=pdf]', this.tb); g.hidden = !this.doc; if (this.doc) $('.pg', this.tb).textContent = `${this.st.page} / ${this.doc.numPages}`; this.tb.hidden = !this.rec; }
  key(e) {
    if (this.kind !== 'pdf') return false;
    if (['ArrowRight', 'PageDown', 'ArrowDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) return this.go(this.st.page + 1);
    if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(e.key)) return this.go(this.st.page - 1);
    return false;
  }
  apply(st) { const id = this.st.id; this.st = Object.assign(defaultState('file'), st); if (st.id !== id || !this.doc) this.load(); else this.renderPage(); }
  serialize() { return clone(this.st); }
  title() { return this.rec?.name || tx('File'); }
  destroy() { this.tok = null; this.ro.disconnect(); if (this.url) URL.revokeObjectURL(this.url); }
};
const FILE_ACCEPT = '.pdf,image/*,video/*,audio/*,.json,.geojson,.topojson,.kml';
function pickFiles(cb, accept = FILE_ACCEPT) { const i = $('#fileIn'); i.value = ''; i.accept = accept; i.onchange = async () => { const recs = await addFiles([...i.files]); cb?.(recs); }; i.click(); }

/* 60-note-web.js */
/* ---------- note pane: big type that fits itself ---------- */
function mdLite(text) {
  const inl = s => esc(s).replace(/(\d)-(?=\d)/g, '$1&#8209;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/(^|[\s(])\*(?!\s)([^*]+?)\*/g, '$1<i>$2</i>');
  let html = '', list = null; const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const raw of String(text || '').split('\n')) {
    const l = raw.trimEnd(); let m;
    if ((m = l.match(/^\s*[-•*]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inl(m[1])}</li>`; continue; }
    if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inl(m[1])}</li>`; continue; }
    close();
    if ((m = l.match(/^#\s+(.*)/))) html += `<h1>${inl(m[1])}</h1>`;
    else if ((m = l.match(/^#{2,}\s+(.*)/))) html += `<h2>${inl(m[1])}</h2>`;
    else if ((m = l.match(/^>\s?(.*)/))) html += `<blockquote>${inl(m[1])}</blockquote>`;
    else if (l.trim()) html += `<p>${inl(l)}</p>`;
  }
  close(); return html || '<p class="muted">Double-click to write</p>';
}
VIEWS.note = class {
  constructor(host, st) {
    this.type = 'note'; this.host = host; this.st = Object.assign(defaultState('note'), st);
    this.el = el('<div class="note"><div class="note-r" translate="no"></div></div>'); this.r = $('.note-r', this.el); host.body.append(this.el);
    this.el.addEventListener('dblclick', () => this.edit());
    const tb = el(`<div class="tb glass chrome" style="left:auto;right:10px"><button class="tb-txt" data-a="edit">${icon('edit')}<span>Edit</span></button></div>`);
    tb.onclick = () => this.editing ? this.done() : this.edit(); this.tb = tb; host.body.append(tb);
    this.ro = new ResizeObserver(() => { if (settling()) return; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.fit()); }); this.ro.observe(this.el);
    this.onSettled = () => this.fit(); addEventListener('stage-settled', this.onSettled);
    this.render();
  }
  render() { this.r.innerHTML = mdLite(this.st.text); this.fit(); }
  fit() {
    if (this.editing) return; const r = this.r; if (!this.el.clientHeight) return;
    let lo = 14, hi = clamp(this.el.clientHeight / 3.2, 18, 150);
    for (let i = 0; i < 13; i++) { const mid = (lo + hi) / 2; r.style.setProperty('--fs', mid + 'px'); if (r.scrollHeight <= r.clientHeight + 1 && r.scrollWidth <= r.clientWidth + 1) lo = mid; else hi = mid; }
    r.style.setProperty('--fs', Math.floor(lo) + 'px');
  }
  edit() {
    if (this.editing) return; this.editing = true;
    const ta = el('<textarea spellcheck="true" aria-label="Note text"></textarea>'); ta.value = this.st.text;
    this.r.replaceWith(ta); this.ta = ta; this.hint = el('<div class="note-hint"># title · - bullet · **bold** · ==highlight==</div>'); this.el.append(this.hint);
    $('span', this.tb).textContent = 'Done'; ta.focus(); Idle.hold(true);
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) { e.preventDefault(); this.done(); } });
    ta.addEventListener('blur', () => setTimeout(() => this.done(), 120));
  }
  done() {
    if (!this.editing) return; this.editing = false; this.st.text = this.ta.value;
    this.ta.replaceWith(this.r); this.hint?.remove(); $('span', this.tb).textContent = 'Edit'; Idle.hold(false);
    this.render(); this.host.changed();
  }
  apply(st) { if (this.editing) this.done(); this.st = Object.assign(defaultState('note'), st); this.render(); }
  serialize() { return { type: 'note', text: this.editing ? this.ta.value : this.st.text }; }
  title() { const m = String(this.st.text || '').match(/^#\s+(.+)$/m); return m ? m[1].replace(/[*=]/g, '').slice(0, 48) : tx('Note'); }
  destroy() { this.ro.disconnect(); removeEventListener('stage-settled', this.onSettled); if (this.editing) Idle.hold(false); }
};

/* ---------- web page pane ---------- */
function embedUrl(u) {
  let m;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/))) { const t = u.match(/[?&]t=(\d+)/); return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0${t ? '&start=' + t[1] : ''}`; }
  if ((m = u.match(/vimeo\.com\/(\d+)/))) return `https://player.vimeo.com/video/${m[1]}`;
  return u;
}
function normUrl(u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { return new URL(u).href; } catch (e) { return ''; } }
function wikiFromUrl(u) { const m = u.match(/^https?:\/\/([a-z-]+)\.(?:m\.)?wikipedia\.org\/wiki\/([^#?]+)/i); return m ? { lang: m[1], title: decodeURIComponent(m[2]).replace(/_/g, ' ') } : null; }
function openUrl(u, host) {
  const url = normUrl(u); if (!url) return; const w = wikiFromUrl(url);
  host = host || targetPane(w ? 'wiki' : 'web');
  if (w) { if (host.view?.type === 'wiki') { host.view.st.lang = w.lang; host.view.load(w.title); } else host.set({ type: 'wiki', lang: w.lang, title: w.title }); }
  else host.set({ type: 'web', url });
  host.changed();
}
VIEWS.web = class {
  constructor(host, st) {
    this.type = 'web'; this.host = host; this.st = Object.assign(defaultState('web'), st);
    this.el = el('<div class="web"></div>'); host.body.append(this.el);
    const tb = el(`<div class="tb mid glass chrome">${DESKTOP ? `<button class="ib" data-a="back" title="Back">${icon('prev')}</button><button class="ib" data-a="fwd" title="Forward">${icon('next')}</button><button class="ib" data-a="reload" title="Reload">${icon('orbit')}</button>` : ''}<input type="text" placeholder="Paste a link: YouTube, a news page, a map…" aria-label="Web address" inputmode="url"><a class="ib" data-a="open" title="Open in your browser" target="_blank" rel="noopener">${icon('link')}</a></div>`);
    this.inp = $('input', tb); this.open = $('[data-a=open]', tb);
    this.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const v = this.inp.value.trim(); if (!/[./]/.test(v) && v) { App.webSearch(v); return; } const w = wikiFromUrl(normUrl(v)); if (w) return openUrl(v, host); this.go(v); this.inp.blur(); } });
    tb.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'back' || a === 'fwd' || a === 'reload') frameNav(this.frame, a); });
    this.tb = tb; host.body.append(tb); this.go(this.st.url, true);
  }
  go(u, quiet) {
    const url = normUrl(u); this.st.url = url; this.inp.value = url; this.open.href = url || '#'; this.el.innerHTML = ''; this.frame = null;
    if (!url) { this.el.append(el(`<div class="pane-msg"><div><b>Show a web page</b>Paste a link below. YouTube and Vimeo links play right here.${DESKTOP ? '' : '<br>Some sites refuse to be shown inside other pages; the link button opens those in your browser, and the Windows app shows them all.'}</div></div>`)); setTimeout(() => this.inp.focus(), 60); if (!quiet) this.host.changed(); return; }
    this.frame = makeFrame(DESKTOP ? url : embedUrl(url)); this.el.append(this.frame);
    if (DESKTOP) { const upd = e => { if (!e.url || e.isMainFrame === false) return; this.st.url = e.url; this.inp.value = e.url; this.open.href = e.url; this.host.refresh(); saveLive(); }; this.frame.addEventListener('did-navigate', upd); this.frame.addEventListener('did-navigate-in-page', upd); }
    if (!quiet) { this.host.changed(); if (!DESKTOP && !/youtube|vimeo/.test(this.frame.src)) toast('If it stays blank, the site blocks embedding. Use the link button.', 3200); }
  }
  apply(st) { if (st.url !== this.st.url) this.go(st.url, true); }
  serialize() { return clone(this.st); }
  title() { try { return new URL(this.st.url).hostname.replace(/^www\./, ''); } catch (e) { return tx('Web page'); } }
};

/* 65-search.js */
/* ---------- web search pane ----------
   In the Windows app this is real DuckDuckGo, inside the pane.
   In a browser, DuckDuckGo refuses to be shown inside other pages, so the pane
   gathers Wikipedia articles, Wikimedia Commons pictures and places itself,
   with one tap to the full DuckDuckGo results in a new tab. */
const DESKTOP = window.stageDesktop || null;
const ddgUrl = q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}&kae=d&kp=-1&kl=wt-wt`;
const stripTags = h => new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent;

/* a frame for any web page: a real browser view in the desktop app, an iframe elsewhere */
function makeFrame(url) {
  if (DESKTOP) {
    const w = document.createElement('webview');
    w.setAttribute('partition', 'persist:web'); w.setAttribute('allowpopups', ''); w.setAttribute('webpreferences', 'contextIsolation=yes, nodeIntegration=no');
    w.setAttribute('src', url); return w;
  }
  const f = el('<iframe referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"></iframe>');
  f.src = url; return f;
}
function frameNav(f, a) { if (f?.tagName !== 'WEBVIEW') return false; try { if (a === 'back' && f.canGoBack()) f.goBack(); else if (a === 'fwd' && f.canGoForward()) f.goForward(); else if (a === 'reload') f.reload(); } catch (e) { } return true; }

VIEWS.search = class {
  constructor(host, st) {
    this.type = 'search'; this.host = host; this.st = Object.assign(defaultState('search'), st);
    this.el = el(`<div class="search${DESKTOP ? ' live' : ''}"></div>`); host.body.append(this.el);
    const tb = el(`<div class="tb mid glass chrome">
      ${DESKTOP ? `<button class="ib" data-a="back" title="Back">${icon('prev')}</button><button class="ib" data-a="fwd" title="Forward">${icon('next')}</button>` : ''}
      <input type="search" placeholder="Search the web" aria-label="Search the web" enterkeyhint="search">
      <a class="tb-txt" data-a="ddg" target="_blank" rel="noopener" title="Open DuckDuckGo in your browser">${icon('link')}<span>DuckDuckGo</span></a>
    </div>`);
    this.inp = $('input', tb); this.tb = tb; host.body.append(tb);
    this.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { this.go(this.inp.value); this.inp.blur(); } if (e.key === 'Escape') this.inp.blur(); });
    tb.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'back' || a === 'fwd') frameNav(this.frame, a); });
    this.go(this.st.q, true);
  }
  go(q, quiet) {
    q = String(q || '').trim(); this.st.q = q; this.inp.value = q; $('[data-a=ddg]', this.tb).href = q ? ddgUrl(q) : 'https://duckduckgo.com';
    this.el.innerHTML = ''; this.frame = null;
    if (!q) { this.el.append(el(`<div class="pane-msg"><div><b>Search the web</b>${DESKTOP ? 'Results come from DuckDuckGo, right here in the pane.' : 'Articles, pictures and places appear here. The DuckDuckGo button opens the full results in your browser.'}</div></div>`)); setTimeout(() => this.inp.focus(), 60); }
    else if (DESKTOP) {
      this.frame = makeFrame(this.st.url || ddgUrl(q)); this.el.append(this.frame);
      this.frame.addEventListener('did-navigate', e => { this.st.url = e.url; saveLive(); });
    } else this.results(q);
    if (!quiet) { delete this.st.url; this.host.changed(); }
  }
  async results(q) {
    const tok = this.tok = uid(), lang = App.lang || 'en';
    const box = el(`<div class="sr"><div class="sr-h"><h2></h2><a class="btn blue" target="_blank" rel="noopener">${icon('search')}All results on DuckDuckGo</a></div><div class="sr-body"><div class="wk-skel" style="width:60%"></div><div class="wk-skel"></div><div class="wk-skel" style="width:80%"></div></div></div>`);
    $('h2', box).textContent = q; $('.sr-h a', box).href = ddgUrl(q); this.el.append(box);
    const [wk, cm, pl] = await Promise.all([
      getJSON(`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=7&srprop=snippet&format=json&origin=*`).catch(() => null),
      getJSON(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=420&format=json&origin=*`).catch(() => null),
      NET.ok ? Palette.places(q).catch(() => []) : []
    ]);
    if (tok !== this.tok) return;
    const body = $('.sr-body', box); body.innerHTML = '';
    const imgs = Object.values(cm?.query?.pages || {}).filter(p => p.imageinfo?.[0]?.thumburl && /\.(jpe?g|png|webp|gif|tiff?)$/i.test(p.title)).sort((a, b) => a.index - b.index).slice(0, 10);
    if (imgs.length) {
      const g = el('<section><h3>Pictures</h3><div class="sr-imgs"></div></section>');
      imgs.forEach(p => {
        const ii = p.imageinfo[0], cap = stripTags(ii.extmetadata?.ImageDescription?.value || p.title.replace(/^File:|\.\w+$/g, '')).slice(0, 160);
        const b = el('<button class="sr-img"><img loading="lazy" alt=""></button>'); $('img', b).src = ii.thumburl; b.title = cap;
        b.onclick = () => this.lightbox(ii.thumburl.replace(/\/\d+px-/, '/1600px-'), cap, ii.descriptionurl);
        $('.sr-imgs', g).append(b);
      });
      body.append(g);
    }
    const arts = wk?.query?.search || [];
    if (arts.length) {
      const s = el('<section><h3>Wikipedia</h3></section>');
      arts.forEach(a => { const r = el(`<button class="sr-row">${icon('wiki')}<span translate="no"><b></b><small></small></span></button>`); $('b', r).textContent = a.title; $('small', r).textContent = stripTags(a.snippet); r.onclick = () => App.openWiki(a.title); s.append(r); });
      body.append(s);
    }
    if (pl.length) {
      const s = el('<section><h3>Places</h3></section>');
      pl.slice(0, 4).forEach(p => { const r = el(`<button class="sr-row">${icon('pin')}<span translate="no"><b></b><small></small></span></button>`); $('b', r).textContent = p.t; $('small', r).textContent = p.d; r.onclick = p.run; s.append(r); });
      body.append(s);
    }
    if (!body.children.length) body.append(el(`<p class="sr-none">${NET.ok ? 'Nothing found here. Try the DuckDuckGo button for the full web.' : 'Search needs the internet. In the online preview it is switched off.'}</p>`));
  }
  lightbox(src, cap, link) {
    const lb = el(`<div class="lightbox"><img alt=""><p></p><div class="btns"><a class="btn" target="_blank" rel="noopener">${icon('link')}Source</a><button class="btn blue">Back to results</button></div></div>`);
    $('img', lb).src = src; $('p', lb).textContent = cap; $('a', lb).href = link || src;
    $('button', lb).onclick = () => lb.remove(); this.el.append(lb);
  }
  key(e) { if (e.key === 'Escape' && $('.lightbox', this.el)) { $('.lightbox', this.el).remove(); return true; } return false; }
  apply(st) { if (st.q !== this.st.q) { this.st = Object.assign(defaultState('search'), st); this.go(st.q, true); } }
  serialize() { return clone(this.st); }
  title() { return this.st.q ? tx('Search: {0}', this.st.q) : tx('Web search'); }
};
App.webSearch = q => { const h = targetPane('search'); if (h.view?.type === 'search') h.view.go(q); else { h.set({ type: 'search', q }); h.changed(); } };

/* 70-ui.js */
/* ---------- topics & scenes ---------- */
const Topics = {
  cur() { return App.topics.find(t => t.id === App.topicId) || null; },
  save() { if (!store.set('topics', App.topics)) toast('Could not save: this browser blocks storage here'); },
  create(name = 'New topic') { const t = { id: 't' + uid(), name, scenes: [] }; App.topics.unshift(t); this.save(); return t; },
  open(id, i = 0) { App.topicId = id; const t = this.cur(); App.sceneIdx = -1; if (t?.scenes.length) goScene(i); else { Dock.sync(); Library.render(); saveLive(); } }
};
function autoName() { const t = visiblePanes().map(p => p.view?.title?.()).filter(x => x && x !== 'Choose…'); return tx(t[0] || 'Scene'); }
function captureScene(update = false) {
  let t = Topics.cur(); if (!t) { t = Topics.create('New topic'); App.topicId = t.id; App.sceneIdx = -1; }
  const old = t.scenes[App.sceneIdx];
  const sc = { id: update && old ? old.id : 's' + uid(), name: update && old ? old.name : autoName(), layout: App.zoomed >= 0 ? 'one' : App.layout, ratios: clone(App.ratios), panes: App.zoomed >= 0 ? [App.panes[App.zoomed].get(), ...App.panes.filter((p, i) => i !== App.zoomed).map(p => p.get())] : App.panes.map(p => p.get()) };
  if (update && old?.notes) sc.notes = old.notes;
  if (update && old?.fly) sc.fly = old.fly;
  if (update && old) t.scenes[App.sceneIdx] = sc; else { t.scenes.splice(App.sceneIdx + 1, 0, sc); App.sceneIdx++; }
  Topics.save(); Dock.sync(); Library.render(); Overview.render(); saveLive();
  toast(update && old ? tx('Updated scene {0}', App.sceneIdx + 1) : tx('Saved as scene {0} of “{1}”', App.sceneIdx + 1, t.name));
  Thumbs.capture(sc.id);
}
function goScene(i, animate = true) {
  const t = Topics.cur(); if (!t || !t.scenes.length) return;
  i = clamp(i, 0, t.scenes.length - 1); const sc = t.scenes[i]; App.sceneIdx = i;
  Ink.clear(); Menu.close(); App.zoomed = -1; App.layout = LAYOUTS[sc.layout] ? sc.layout : 'one'; Object.assign(App.ratios, sc.ratios || {});
  relayout();
  (sc.panes || []).slice(0, 3).forEach((ps, k) => App.panes[k].set(ps, { animate, fly: sc.fly }));
  App.panes.forEach(p => p.refresh()); Dock.sync(); Library.render(); Overview.render(); saveLive();
  return Thumbs.ensure(sc.id);
}
function stepScene(d) {
  const t = Topics.cur();
  if (!t || !t.scenes.length) return toast('Open a topic in the Library (B), or press S to save this view as a scene', 3000);
  const n = App.sceneIdx + d; if (n < 0) return toast('This is the first scene'); if (n >= t.scenes.length) return toast('That was the last scene');
  goScene(n);
}
function importLibrary(obj) {
  let list = Array.isArray(obj) ? obj : obj?.topics ? obj.topics : obj?.scenes ? [obj] : null;
  if (!list?.length) return toast('No topics found in that file');
  list = list.filter(t => t && Array.isArray(t.scenes)).map(t => ({ id: 't' + uid(), name: String(t.name || tx('Imported topic')), scenes: t.scenes.filter(s => s && typeof s === 'object').map(s => { const o = { ...s, id: 's' + uid() }; if (typeof o.notes !== 'string' || !o.notes) delete o.notes; return o; }) }));
  App.topics.unshift(...list); Topics.save(); Library.render(); toast(txn(list.length, 'Imported 1 topic', 'Imported {0} topics'));
}
function exportLibrary() {
  const data = JSON.stringify({ app: 'Stage', version: 1, exported: new Date().toISOString(), topics: App.topics }, null, 1);
  if (!NET.ok && window.maplibregl) { navigator.clipboard?.writeText(data).then(() => toast('Copied your topics as text; file downloads work in the downloaded Stage.html'), () => toast('Export works in the downloaded Stage.html')); return; }
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = `stage-topics-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove();
    toast('Saved a backup file of your topics');
  } catch (e) { navigator.clipboard?.writeText(data).then(() => toast('Copied your topics as text'), () => toast('Export is blocked here')); }
}

/* ---------- installing as an app (PWA) ---------- */
const Install = {
  ev: null, get ready() { return !!this.ev; },
  standalone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  async prompt() { if (!this.ev) return; this.ev.prompt(); const r = await this.ev.userChoice.catch(() => null); this.ev = null; if (r?.outcome === 'accepted') toast('Installing Stage'); Library.render(); }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Install.ev = e; });
addEventListener('appinstalled', () => { Install.ev = null; toast('Stage is installed'); });

/* ---------- app-level actions ---------- */
/* a GeoJSON/TopoJSON/KML file goes onto a map panel as a layer */
App.addLayer = (rec, h = targetPane('map')) => { if (h.view?.type !== 'map') { h.set(defaultState('map')); h.changed(); } return h.view.addLayer(rec.id); };
App.showPlace = async p => { const h = targetPane('map'); if (h.view?.type !== 'map') { h.set(defaultState('map')); } h.changed(); await h.view.goTo(p); };
App.openWiki = (title, lang) => { const h = targetPane('wiki'); if (h.view?.type === 'wiki') { if (lang) h.view.st.lang = lang; h.view.load(title); } else h.set({ type: 'wiki', lang: lang || App.lang, title }); h.changed(); };
App.openFile = rec => { if (fileKind(rec) === 'geo') return App.addLayer(rec); const h = targetPane('file'); h.set({ type: 'file', id: rec.id, page: 1 }); h.changed(); };
App.newPane = kind => { const h = targetPane(kind === 'pitch' ? 'board' : kind); h.set(defaultState(kind)); h.changed(); };
function mapView() { const f = App.panes[App.focus]; if (f.visible && f.view?.type === 'map') return f.view; return visiblePanes().find(p => p.view?.type === 'map')?.view; }

/* ---------- dock ---------- */
const Dock = {
  init() {
    const d = $('#dock'), ic = { library: 'library', prev: 'prev', next: 'next', capture: 'plus', notes: 'notes', presenter: 'present', pen: 'pen', laser: 'laser', search: 'search', fullscreen: 'full', help: 'help' };
    $$('[data-act]', d).forEach(b => { if (ic[b.dataset.act] && b.classList.contains('ib')) b.innerHTML = icon(ic[b.dataset.act]); });
    $('#lays').innerHTML = LAYOUT_KEYS.map((k, i) => `<button class="ib lay" data-lay="${k}" title="${LAYOUTS[k].name} (${i + 1})" aria-label="${LAYOUTS[k].name} layout"><svg viewBox="0 0 24 24">${LAYOUT_GLYPH[k]}</svg></button>`).join('');
    d.addEventListener('click', e => {
      const l = e.target.closest('[data-lay]'); if (l) return setLayout(l.dataset.lay);
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'library') Library.toggle(); if (a === 'prev') stepScene(-1); if (a === 'next') stepScene(1);
      if (a === 'capture') { const t = Topics.cur(); if (t && t.scenes[App.sceneIdx]) Menu.open(e.target.closest('button'), [{ id: 'new', text: 'Save as a new scene', icon: 'plus', k: 'S' }, { id: 'upd', text: `Update scene ${App.sceneIdx + 1}`, icon: 'check', k: '⇧S' }], id => captureScene(id === 'upd'), { up: true }); else captureScene(false); }
      if (a === 'pen') Ink.set('pen'); if (a === 'laser') Ink.set('laser'); if (a === 'search') Palette.open('');
      if (a === 'fullscreen') toggleFullscreen(); if (a === 'help') Help.open();
      if (a === 'notes') Notes.toggle(); if (a === 'presenter') Presenter.open();
      if (a === 'layouts') Menu.open(e.target.closest('button'), LAYOUT_KEYS.map((k, i) => ({ id: k, text: LAYOUTS[k].name, k: String(i + 1), on: k === App.layout })), id => setLayout(id), { up: true });
    });
  },
  sync() {
    const t = Topics.cur(), b = $('#sceneBtn'); if (!b) return;
    if (t) { const sc = t.scenes[App.sceneIdx]; $('b', b).textContent = sc ? sc.name : t.name; $('small', b).textContent = sc ? `${t.name} · ${tx('{0} of {1}', App.sceneIdx + 1, t.scenes.length)}` : `${txn(t.scenes.length, '1 scene', '{0} scenes')} · ${tx('not on a scene')}`; }
    else { $('b', b).textContent = tx('Free stage'); $('small', b).textContent = 'No topic open'; }
    $('[data-act=prev]').disabled = !t || App.sceneIdx <= 0; $('[data-act=next]').disabled = !t || App.sceneIdx >= (t?.scenes.length || 0) - 1;
    $$('#lays [data-lay]').forEach(x => x.classList.toggle('on', x.dataset.lay === App.layout && App.zoomed < 0));
    const lb = $('[data-act=layouts]'); if (lb) lb.innerHTML = `<svg viewBox="0 0 24 24" class="layg">${LAYOUT_GLYPH[App.layout]}</svg>`;
    $('[data-act=notes]')?.classList.toggle('on', Notes.isOpen());
    Notes.sync(); Presenter.push();
    $('[data-act=pen]').classList.toggle('on', Ink.mode === 'pen'); $('[data-act=laser]').classList.toggle('on', Ink.mode === 'laser');
  }
};
function toggleFullscreen() {
  try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => toast('Full screen is not allowed here; try your browser’s own full-screen key')); }
  catch (e) { toast('Full screen is not allowed here'); }
}

/* ---------- search palette ---------- */
const Palette = {
  items: [], sel: 0,
  init() {
    const inp = $('#palIn');
    inp.addEventListener('input', () => this.query(inp.value));
    inp.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'ArrowDown') { this.sel = Math.min(this.items.length - 1, this.sel + 1); this.paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { this.sel = Math.max(0, this.sel - 1); this.paint(); e.preventDefault(); }
      else if (e.key === 'Enter') { e.preventDefault(); const v = inp.value.trim(); if (e.shiftKey && v) { this.close(); App.webSearch(v); } else this.run(this.items[this.sel]); }
      else if (e.key === 'Escape') this.close();
    });
    $('#palette').addEventListener('pointerdown', e => { if (e.target.id === 'palette') this.close(); });
    $('#palRes').addEventListener('click', e => { const r = e.target.closest('[data-i]'); if (r) this.run(this.items[+r.dataset.i]); });
    $('#palRes').addEventListener('pointermove', e => { const r = e.target.closest('[data-i]'); if (r && +r.dataset.i !== this.sel) { this.sel = +r.dataset.i; this.paint(); } });
  },
  isOpen() { return $('#palette').classList.contains('open'); },
  open(q = '') { Menu.close(); if (this.isOpen()) return $('#palIn').focus(); $('#palette').classList.add('open'); const i = $('#palIn'); i.value = q; i.focus(); this.query(q); Idle.hold(true); },
  close() { if (!this.isOpen()) return; $('#palette').classList.remove('open'); $('#palIn').blur(); Idle.hold(false); },
  run(it) { if (!it) return; this.close(); try { it.run(); } catch (e) { console.error(e); } },
  local(q) {
    const s = q.trim().toLowerCase(), out = [], has = x => !s || x.toLowerCase().includes(s);
    App.topics.forEach(t => {
      if (has(t.name)) out.push({ g: 'Topics', icon: 'library', c: '#5e5ce6', t: t.name, d: txn(t.scenes.length, '1 scene', '{0} scenes'), run: () => Topics.open(t.id) });
      if (s) t.scenes.forEach((sc, i) => { if (has(sc.name)) out.push({ g: 'Topics', icon: 'play', c: '#5e5ce6', t: sc.name, d: `${t.name} · ${tx('scene {0}', i + 1)}`, run: () => { App.topicId = t.id; goScene(i); } }); });
    });
    const acts = [
      ...LAYOUT_KEYS.map((k, i) => ({ t: tx('Layout: {0}', tx(LAYOUTS[k].name)), d: tx('Key {0}', i + 1), icon: 'layers', run: () => setLayout(k) })),
      ...['map', 'wiki', 'search', 'board', 'pitch', 'note', 'file', 'web'].map(k => ({ t: tx(`New ${TYPE_META[k].name.toLowerCase()}`), d: 'Opens in a free or selected pane', icon: TYPE_META[k].icon, c: TYPE_META[k].c, run: () => App.newPane(k) })),
      { t: tx('Satellite view'), d: 'Map style', icon: 'sat', run: () => (mapView() || (App.newPane('map'), mapView()))?.setStyle('satellite') },
      { t: tx('Atlas view'), d: 'Map style', icon: 'globe', run: () => (mapView() || (App.newPane('map'), mapView()))?.setStyle('atlas') },
      { t: tx('Clear drawings over the stage'), d: 'Key C', icon: 'trash', run: () => Ink.clear() },
      { t: tx('Save this view as a scene'), d: 'Key S', icon: 'plus', run: () => captureScene(false) },
      { t: tx('Speaker notes for this scene'), d: 'Shift N', icon: 'notes', run: () => Notes.open() },
      { t: tx('Scene overview'), d: 'Shift O · every scene of this topic, jump to any', icon: 'grid', run: () => Overview.open() },
      { t: tx('Export handout'), d: 'One page per scene with its picture and notes; print or save as PDF', icon: 'print', run: () => Handout.print() },
      { t: tx('Presenter view'), d: 'Shift P · notes, next scene and a timer in a second window', icon: 'present', run: () => Presenter.open() },
      { t: tx('Add files to the library'), d: 'PDF, images, video', icon: 'import', run: () => pickFiles(r => r[0] && App.openFile(r[0])) },
      { t: tx('Keyboard shortcuts'), d: 'Key ?', icon: 'help', run: () => Help.open() }
    ].filter(a => has(a.t));
    acts.slice(0, s ? 6 : 99).forEach(a => out.push({ g: 'Actions', c: a.c || '#48484a', ...a }));
    return out;
  },
  async query(q) {
    const tok = this.tok = uid(); const local = this.local(q); const s = q.trim();
    const url = /^(https?:\/\/|www\.)\S+$/i.test(s) || /^[\w-]+(\.[\w-]+)+\/\S*$/.test(s) ? [{ g: 'Link', icon: 'link', c: '#5ac8fa', t: tx('Open this link'), d: s, run: () => openUrl(s) }] : [];
    const pending = s.length >= 2 && NET.ok && !url.length;
    this.set([...url, ...(s.length >= 2 && !url.length ? [this.webItem(s)] : []), ...local], pending ? 'Searching places and Wikipedia…' : '');
    if (!pending) return;
    await sleep(240); if (tok !== this.tok) return;
    const [pl, wk] = await Promise.all([this.places(s), this.wiki(s)]); if (tok !== this.tok) return;
    const extra = [...pl, ...wk, this.webItem(s)];
    this.set([...extra, ...local], '');
  },
  webItem(s) { return { g: 'Web', icon: 'search', c: '#de5833', t: tx('Search the web for “{0}”', s), d: DESKTOP ? 'DuckDuckGo, inside a pane · Shift+Enter' : 'Articles, pictures and DuckDuckGo · Shift+Enter', run: () => App.webSearch(s) }; },
  async places(q) {
    const lang = ['en', 'de', 'fr', 'it'].includes(App.lang) ? `&lang=${App.lang}` : '';
    try {
      const r = await getJSON(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5${lang}`, 6000);
      return (r.features || []).map(f => {
        const p = f.properties, [lng, lat] = f.geometry.coordinates, kind = p.type || p.osm_value;
        const d = [kind && kind !== 'other' ? kind[0].toUpperCase() + kind.slice(1) : '', p.state !== p.name ? p.state : '', p.country !== p.name ? p.country : ''].filter(Boolean).join(' · ');
        return { g: 'Places', icon: 'pin', c: '#0a84ff', t: p.name || q, d, run: () => App.showPlace({ name: p.name, lng, lat, extent: p.extent, kind, osm: { type: p.osm_type, id: p.osm_id } }) };
      });
    } catch (e) { return []; }
  },
  async wiki(q) {
    try {
      const r = await getJSON(`https://${App.lang}.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=4&search=${encodeURIComponent(q)}`, 6000);
      return r[1].map((t, i) => ({ g: 'Wikipedia', icon: 'wiki', c: '#636366', t, d: r[2][i] || tx('Article'), run: () => App.openWiki(t) }));
    } catch (e) { return []; }
  },
  set(items, note) { this.items = items; this.sel = 0; this.note = note; this.paint(); },
  paint() {
    let g = '', html = '';
    this.items.forEach((it, i) => { if (it.g !== g) { g = it.g; html += `<div class="pal-g">${esc(g)}</div>`; } html += `<button class="pal-r${i === this.sel ? ' sel' : ''}" data-i="${i}"><span class="t" style="--c:${it.c || '#48484a'}">${icon(it.icon || 'search')}</span><span style="min-width:0"><b translate="no">${esc(it.t)}</b>${it.d ? `<small>${esc(it.d)}</small>` : ''}</span></button>`; });
    if (this.note) html = `<div class="pal-empty">${esc(this.note)}</div>` + html;
    if (!html) html = `<div class="pal-empty">${NET.ok ? 'Nothing found' : 'Place search and Wikipedia need the internet; showing your topics and actions only.'}</div>`;
    $('#palRes').innerHTML = html; $('#palRes .sel')?.scrollIntoView({ block: 'nearest' });
  }
};

/* ---------- library drawer ---------- */
const Library = {
  isOpen() { return $('#lib').classList.contains('open'); },
  toggle(on = !this.isOpen()) { if (on === this.isOpen()) return; $('#lib').classList.toggle('open', on); Idle.hold(on); if (on) { this.fresh = true; this.render(); } this.confirm = null; },
  async render() {
    const L = $('#lib'); if (!this.isOpen() && L.innerHTML) return;
    if (L.classList.contains('sorting')) return; /* a drag is in progress; it renders when it ends */
    const tok = this.rtok = {}, files = await FileDB.list(); if (tok !== this.rtok) return;
    const t = Topics.cur(), sample = App.topics.some(x => x.sample);
    /* keyboard users keep their place when the drawer redraws */
    const fk = this.kbd ? document.activeElement?.closest?.('#lib [data-fk]')?.dataset.fk : null, fresh = this.fresh, scroll = fresh ? 0 : $('.lib-b', L)?.scrollTop || 0; this.fresh = false;
    const row = (cls, n, name, sub, acts, data) => `<div class="row ${cls}" ${data}>${n != null ? `<span class="n">${n}</span>` : ''}<div class="nm"><b translate="no">${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div><div class="acts">${acts}</div></div>`;
    const act = (a, ic, title, extra = '') => `<button class="ib ${extra}" data-a="${a}" title="${title}" aria-label="${title}">${icon(ic)}</button>`;
    const del = key => this.confirm === key ? `<button class="btn danger" data-a="del" style="height:32px">Delete?</button>` : act('del', 'trash', 'Delete');
    L.innerHTML = `<div class="lib-h"><h2>Library</h2><button class="ib" data-a="close" aria-label="Close">${icon('close')}</button></div><div class="lib-b">
      <section class="lib-s"><h3>Topics <button class="ib" data-a="newTopic" title="New topic">${icon('plus')}</button></h3>
        ${App.topics.map(x => this.editing === x.id ? `<div class="row on" data-t="${x.id}"><input value="${esc(x.name)}" data-edit="topic"></div>` : row(x.id === App.topicId ? 'on' : '', null, x.name, `${txn(x.scenes.length, '1 scene', '{0} scenes')}${x.sample ? ' · ' + tx('sample') : ''}`, act('ren', 'edit', 'Rename') + act('dup', 'dup', 'Duplicate') + del('t' + x.id), `data-t="${x.id}"`)).join('') || '<p class="lib-note">No topics yet. A topic is a list of scenes you step through.</p>'}
        ${sample ? '<p class="lib-note">The sample topics show what scenes can do. Edit or delete them freely.</p>' : ''}
      </section>
      ${t ? `<section class="lib-s"><h3><span>${tx('Scenes in “{0}”', `<span translate="no">${esc(t.name)}</span>`)}</span>${t.scenes.length ? `<span class="h-acts"><button class="ib" data-a="handout" title="Export handout: one page per scene, print or save as PDF" aria-label="Export handout">${icon('print')}</button><button class="ib" data-a="overview" title="All scenes (⇧O)" aria-label="Scene overview">${icon('grid')}</button></span>` : ''}</h3>
        ${t.scenes.length ? `<div class="sgrid" role="list" aria-label="Scenes">${t.scenes.map((s, i) => {
          const on = i === App.sceneIdx, kinds = (s.panes || []).slice(0, LAYOUTS[s.layout]?.n || 1).map(p => TYPE_META[p.type === 'board' && p.bg === 'pitch' ? 'pitch' : p.type]?.name).filter(Boolean).map(n => tx(n)).join(', ');
          return `<div class="scard${on ? ' on' : ''}" role="listitem" data-s="${i}">
            <button class="th" data-a="go" data-fk="th${esc(s.id)}" data-th="${esc(s.id)}"${Thumbs.style(s.id)} title="${esc(`${tx(LAYOUTS[s.layout]?.name || '')} · ${kinds}`)}" aria-label="${esc(tx(on ? 'Scene {0}: {1}, current. Alt and arrow keys move it' : 'Scene {0}: {1}. Alt and arrow keys move it', i + 1, s.name))}">${sceneGlyph(s)}<span class="n">${i + 1}</span>${FLY_NAMES[s.fly] && s.fly !== 'normal' ? `<i class="fb" data-fly="${s.fly}" title="${esc(tx(FLY_NAMES[s.fly]))}">${icon(s.fly === 'cut' ? 'cut' : 'fly')}</i>` : ''}</button>
            <div class="sc-f">${this.editing === s.id ? `<input value="${esc(s.name)}" data-edit="scene" aria-label="Scene name">` : `<b translate="no">${esc(s.name)}</b>`}</div>
            <div class="acts">${act('ren', 'edit', 'Rename')}${act('fly', 'fly', FLY_NAMES[s.fly] || FLY_NAMES.normal, s.fly && s.fly !== 'normal' ? 'on' : '')}${act('dup', 'dup', 'Duplicate scene')}${del('s' + s.id)}</div></div>`;
        }).join('')}</div><p class="lib-note">${matchMedia('(pointer: coarse)').matches ? 'Tap a scene to show it and its buttons. Touch and hold, then drag, to reorder.' : 'Drag scenes to reorder them, or use Alt and the arrow keys.'}</p>` : '<p class="lib-note">Arrange the stage, then save it as a scene.</p>'}
        <div class="btns"><button class="btn blue" data-a="capture">${icon('plus')}Save view as scene</button>${t.scenes[App.sceneIdx] ? `<button class="btn" data-a="update">${tx('Update scene {0}', App.sceneIdx + 1)}</button>` : ''}</div>
      </section>` : ''}
      <section class="lib-s"><h3>Files <button class="ib" data-a="addFiles" title="Add files">${icon('plus')}</button></h3>
        ${files.map(f => row('', null, f.name, `${fileKind(f).toUpperCase()} · ${fmtSize(f.size)}`, del('f' + f.id), `data-f="${f.id}"`)).join('') || '<p class="lib-note">Drop PDFs, images or videos anywhere on the stage. They are kept in this browser.</p>'}
      </section>
      <section class="lib-s"><h3>Appearance</h3><select data-a="theme" aria-label="Appearance" title="Light or dark Wikipedia, search, notes and football pitch">${[['auto', 'Automatic (follows the system)'], ['light', 'Light'], ['dark', 'Dark']].map(([k, n]) => `<option value="${k}"${k === Theme.mode ? ' selected' : ''}>${n}</option>`).join('')}</select><p class="lib-note">Wikipedia, search results, notes and the football pitch.</p></section>
      <section class="lib-s"><h3>Language</h3><select data-a="ui" aria-label="Language of the controls" title="Language of the controls">${UI_LANGS.map(([k, n]) => `<option value="${k}"${k === I18n.lang ? ' selected' : ''}>${n}</option>`).join('')}</select><p class="lib-note">Menus, buttons and messages. Stage restarts to switch.</p></section>
      <section class="lib-s"><h3>Wikipedia language</h3><select data-a="lang" aria-label="Wikipedia language">${WIKI_LANGS.map(([k, n]) => `<option value="${k}"${k === App.lang ? ' selected' : ''}>${n}</option>`).join('')}</select></section>
      <section class="lib-s"><h3>App</h3>${DESKTOP ? '<p class="lib-note">You are using the Stage app for Windows. Web pages and DuckDuckGo open inside panes.</p>' : Install.ready ? `<div class="btns"><button class="btn blue" data-a="install">${icon('import')}Install Stage as an app</button></div><p class="lib-note">Adds Stage to your Start menu or home screen, in its own window.</p>` : Install.standalone() ? '<p class="lib-note">Stage is installed as an app on this device.</p>' : `<p class="lib-note">To install: in Edge or Chrome use the install icon in the address bar; on iPhone use Share → Add to Home Screen.</p>`}</section>
      <section class="lib-s"><h3>Backup and sharing</h3><div class="btns"><button class="btn" data-a="export">${icon('export')}Export topics</button><button class="btn" data-a="import">${icon('import')}Import</button></div><p class="lib-note">Topics are saved in this browser automatically. Export makes a .json file you can keep, edit or open on another computer; files are not inside it.</p></section>
    </div>`;
    $('.lib-b', L).scrollTop = scroll; Thumbs.fill(L);
    const on = fresh && $('.scard.on', L), lb = $('.lib-b', L);
    if (on) { const d = on.getBoundingClientRect().bottom - lb.getBoundingClientRect().bottom; if (d > 0) lb.scrollTop += d + 12; }
    if (fk) $(`#lib [data-fk="${CSS.escape(fk)}"]`)?.focus();
    const inp = $('input[data-edit]', L); if (inp) { inp.focus(); inp.select(); const fin = ok => { const v = inp.value.trim(); if (ok && v) { if (inp.dataset.edit === 'topic') App.topics.find(x => x.id === this.editing).name = v; else Topics.cur().scenes.find(s => s.id === this.editing).name = v; Topics.save(); Dock.sync(); } this.editing = null; this.render(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); }; inp.onblur = () => fin(true); }
  },
  init() {
    const L = $('#lib');
    L.addEventListener('change', e => { if (e.target.dataset.a === 'theme') Theme.set(e.target.value); if (e.target.dataset.a === 'ui') I18n.set(e.target.value); if (e.target.dataset.a === 'lang') { App.lang = e.target.value; store.set('lang', App.lang); toast(tx('New Wikipedia panes and search use {0}', e.target.selectedOptions[0].text)); } });
    initSceneDrag(L);
    L.addEventListener('pointerdown', () => { this.kbd = false; }, true);
    /* scene cards: arrows move between them, Alt + arrows move the scene itself */
    L.addEventListener('keydown', e => {
      this.kbd = true; const th = e.target.closest?.('.scard .th'); if (!th) return;
      const i = +th.closest('.scard').dataset.s, n = Topics.cur()?.scenes.length || 0, c = gridCols(th.closest('.sgrid'));
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -c, ArrowDown: c }[e.key];
      if (d && !e.metaKey && !e.ctrlKey) {
        e.preventDefault(); e.stopPropagation(); const j = clamp(i + d, 0, n - 1);
        if (e.altKey) { if (moveScene(i, j)) toast(tx('Moved “{0}” to position {1}', Topics.cur().scenes[j].name, j + 1)); }
        else $(`.scard[data-s="${j}"] .th`, L)?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
    });
    L.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'), a = b?.dataset.a, r = e.target.closest('.row,.scard');
      if (e.target.closest('input,select')) return;
      if (performance.now() - (this.dragEnd || 0) < 400) return; /* the click that ends a drag */
      if (a === 'close') return this.toggle(false);
      if (a === 'overview') return Overview.open();
      if (a === 'handout') return Handout.print(undefined, b);
      if (a === 'newTopic') { const t = Topics.create('New topic'); App.topicId = t.id; App.sceneIdx = -1; this.editing = t.id; Dock.sync(); return this.render(); }
      if (a === 'capture') return captureScene(false); if (a === 'update') return captureScene(true);
      if (a === 'addFiles') return pickFiles(); if (a === 'export') return exportLibrary();
      if (a === 'install') return Install.prompt();
      if (a === 'import') { const i = $('#importIn'); i.value = ''; i.onchange = async () => { try { importLibrary(JSON.parse(await i.files[0].text())); } catch (x) { toast('That file is not a Stage export'); } }; return i.click(); }
      if (!r) return;
      const tid = r.dataset.t, si = r.dataset.s != null ? +r.dataset.s : null, fid = r.dataset.f;
      if (a === 'del') {
        const key = tid ? 't' + tid : si != null ? 's' + Topics.cur().scenes[si].id : 'f' + fid;
        if (this.confirm !== key) { this.confirm = key; return this.render(); }
        this.confirm = null;
        if (tid) deleteTopic(tid);
        else if (si != null) deleteScene(si);
        else { await FileDB.del(fid); }
        Dock.sync(); return this.render();
      }
      this.confirm = null;
      if (a === 'ren') { this.editing = tid || Topics.cur().scenes[si].id; return this.render(); }
      if (a === 'dup' && tid) { const src = App.topics.find(x => x.id === tid); const c = clone(src); c.id = 't' + uid(); c.name = src.name + ' copy'; delete c.sample; c.scenes.forEach((s, k) => { s.id = 's' + uid(); Thumbs.copy(src.scenes[k].id, s.id); }); App.topics.splice(App.topics.indexOf(src) + 1, 0, c); Topics.save(); return this.render(); }
      if (a === 'dup' && si != null) { duplicateScene(si); return; }
      if (a === 'fly' && si != null) { flyMenu(e.target.closest('[data-a]'), si); return; }
      if (tid) { Topics.open(tid); return; }
      if (si != null) { goScene(si); return; }
      if (fid) { const rec = await FileDB.get(fid); if (rec) App.openFile(rec); }
    });
  }
};

/* ---------- drawing over the whole stage: pen + laser ---------- */
const Ink = {
  mode: null, strokes: [], cur: null, trail: [], dot: null,
  init() {
    const cv = this.cv = $('#ink'); this.ctx = cv.getContext('2d');
    const fit = () => { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; this.d = d; this.draw(); };
    addEventListener('resize', fit); fit();
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId); const p = [e.clientX, e.clientY];
      if (this.mode === 'pen') this.cur = { t: 'pen', c: App.color === '#1c1c1e' ? '#ff453a' : App.color, w: 5, p: [p] };
      else this.down = true; this.draw();
    });
    cv.addEventListener('pointermove', e => {
      const p = [e.clientX, e.clientY];
      if (this.mode === 'laser') { this.dot = p; this.trail.push({ p, t: performance.now(), hold: !!this.down }); this.loop(); return; }
      if (this.cur) { const l = this.cur.p[this.cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2) { this.cur.p.push(p); this.draw(); } }
    });
    const up = () => { if (this.cur) { this.strokes.push(this.cur); this.cur = null; this.draw(); } this.down = false; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { this.dot = null; this.loop(); });
  },
  set(m) { this.mode = this.mode === m ? null : m; this.cv.classList.toggle('on', !!this.mode); this.cv.style.cursor = this.mode === 'laser' ? 'none' : ''; this.dot = null; this.trail = []; this.draw(); Dock.sync(); if (this.mode === 'pen') toast('Draw anywhere · C clears · Esc stops'); if (this.mode === 'laser') toast('Laser on · hold the button to leave a short trail · Esc stops'); },
  clear() { this.strokes = []; this.cur = null; this.trail = []; this.draw(); },
  loop() { if (this.raf) return; const f = () => { this.raf = null; this.draw(); if (this.trail.length || this.dot) this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); },
  draw() {
    const c = this.ctx; if (!c) return; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
    this.strokes.forEach(s => drawStroke(c, s, true)); if (this.cur) drawStroke(c, this.cur, true);
    if (this.mode !== 'laser') return;
    const now = performance.now(); this.trail = this.trail.filter(q => now - q.t < (q.hold ? 1500 : 260));
    if (this.trail.length > 1) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#ff2d55'; c.shadowBlur = 14;
      for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1], b = this.trail[i], life = b.hold ? 1500 : 260, f = 1 - (now - b.t) / life; c.strokeStyle = `rgba(255,59,48,${(f * .9).toFixed(3)})`; c.lineWidth = 3 + 4 * f; c.beginPath(); c.moveTo(a.p[0], a.p[1]); c.lineTo(b.p[0], b.p[1]); c.stroke(); }
      c.restore();
    }
    if (this.dot) { c.save(); c.shadowColor = '#ff2d55'; c.shadowBlur = 22; c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(this.dot[0], this.dot[1], 7, 0, 7); c.fill(); c.fillStyle = '#ffd1cf'; c.beginPath(); c.arc(this.dot[0], this.dot[1], 2.6, 0, 7); c.fill(); c.restore(); }
  }
};

/* ---------- controls fade away while you talk ---------- */
const Idle = {
  holds: 0, t: null, over: false,
  poke() {
    document.body.classList.remove('idle'); clearTimeout(this.t);
    this.t = setTimeout(() => {
      const ae = document.activeElement;
      if (this.holds > 0 || this.over || Menu.el || (ae && ae.matches('input,textarea,select,[contenteditable=true]'))) return this.poke();
      document.body.classList.add('idle');
    }, 2800);
  },
  hold(on) { this.holds = Math.max(0, this.holds + (on ? 1 : -1)); this.poke(); }
};

/* ---------- help ---------- */
const Help = { open() { $('#help').classList.add('open'); Idle.hold(true); setTimeout(() => $('#helpOk').focus(), 30); }, close() { if (!$('#help').classList.contains('open')) return false; $('#help').classList.remove('open'); Idle.hold(false); store.set('helped', 1); return true; } };

/* ---------- keyboard ---------- */
function onKey(e) {
  const k = e.key;
  if (Overview.isOpen()) return Overview.key(e);
  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') { e.preventDefault(); Palette.isOpen() ? Palette.close() : Palette.open(''); return; }
  if (k === 'Escape') {
    if (Palette.isOpen()) return Palette.close(); if (Help.close()) return; if (Menu.el) return Menu.close();
    if (Notes.close()) return;
    if (Library.isOpen()) return Library.toggle(false);
    if (App.panes[App.focus]?.view?.key?.(e)) return;
    if (Ink.mode) return Ink.set(Ink.mode); if (App.zoomed >= 0) return toggleZoom(App.zoomed); return;
  }
  if (isTyping(e) || Palette.isOpen() || $('#help').classList.contains('open')) return;
  /* Shift+P, Shift+N and Shift+O come before the views: the whiteboard uses plain P and N for its tools, and plain O spins the globe */
  if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && k.toLowerCase() === 'p') { e.preventDefault(); return Presenter.open(); }
  if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && k.toLowerCase() === 'n') { e.preventDefault(); return Notes.toggle(); }
  if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && k.toLowerCase() === 'o') { e.preventDefault(); Library.toggle(false); return Overview.toggle(); }
  const v = App.panes[App.focus]?.visible ? App.panes[App.focus].view : null;
  if (v?.key && v.key(e)) { e.preventDefault(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const lk = k.toLowerCase();
  if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); stepScene(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); stepScene(-1); }
  else if (k === '/') { e.preventDefault(); Palette.open(''); }
  else if (k === '?') Help.open();
  else if (/^[1-5]$/.test(k)) setLayout(LAYOUT_KEYS[+k - 1]);
  else if (lk === 'f') toggleZoom();
  else if (lk === 'd') Ink.set('pen');
  else if (lk === 'l') Ink.set('laser');
  else if (lk === 'c') { Ink.clear(); toast('Drawings cleared'); }
  else if (lk === 's') captureScene(e.shiftKey);
  else if (lk === 'b') Library.toggle();
  else if (lk === 'g') { const m = mapView(); if (m) m.setProj(m.st.proj === 'globe' ? 'flat' : 'globe'); }
  else if (lk === 'o') mapView()?.toggleOrbit();
}

/* ---------- drag & drop files or links onto panes ---------- */
/* paste a picture straight onto the selected whiteboard */
addEventListener('paste', e => {
  if (isTyping(e)) return; const v = App.panes[App.focus]?.view; if (v?.type !== 'board') return;
  const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); v.addImage(f); }
});
function paneAt(x, y) { return visiblePanes().find(p => { const r = p.el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); }
function initDrop() {
  const clear = () => App.panes.forEach(p => p.el.classList.remove('drop'));
  addEventListener('dragover', e => { e.preventDefault(); const p = paneAt(e.clientX, e.clientY); App.panes.forEach(x => x.el.classList.toggle('drop', x === p)); });
  addEventListener('dragleave', e => { if (!e.relatedTarget) clear(); });
  addEventListener('drop', async e => {
    e.preventDefault(); const p = paneAt(e.clientX, e.clientY) || targetPane('file'); clear();
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length && p.view?.type === 'board' && files.every(f => f.type.startsWith('image/'))) { const r = p.view.cv.getBoundingClientRect(); const at = [(e.clientX - r.left - p.view.ox) / p.view.s, (e.clientY - r.top - p.view.oy) / p.view.s]; for (const f of files) await p.view.addImage(f, at); return; }
    if (files.length) { const recs = await addFiles(files), geo = recs.filter(r => fileKind(r) === 'geo'); if (geo.length) { const h = p.view?.type === 'map' ? p : targetPane('map'); for (const r of geo) await App.addLayer(r, h); } const r0 = recs.find(r => fileKind(r) !== 'geo'); if (r0 && !geo.length) { p.set({ type: 'file', id: r0.id, page: 1 }); p.changed(); } return; }
    const u = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '').trim().split('\n')[0];
    if (/^https?:\/\//i.test(u)) openUrl(u, p);
  });
}

/* 72-scenes.js */
/* ---------- scene thumbnails, scene operations, reordering, scene overview ---------- */
const THUMB_W = 320;
const roundRect = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
/* draw `src` (natural size sw×sh) fitted inside box [x, y, w, h] */
function drawContain(c, src, sw, sh, [x, y, w, h]) {
  if (!sw || !sh) return; const k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k;
  c.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
/* false for sources that would taint the thumbnail (or are empty) */
function readable(src) { try { const t = document.createElement('canvas'); t.width = t.height = 1; const g = t.getContext('2d'); g.drawImage(src, 0, 0, 1, 1); g.getImageData(0, 0, 1, 1); return true; } catch (e) { return false; } }
function ellipsize(c, s, max) { if (c.measureText(s).width <= max) return s; while (s.length > 1 && c.measureText(s + '…').width > max) s = s.slice(0, -1); return s.trimEnd() + '…'; }

/* MapLibre clears its WebGL buffer after each frame: ask for one frame and copy it inside the 'render' event */
function mapFrame(m) {
  return new Promise(res => {
    let done = false;
    const fin = v => { if (done) return; done = true; clearTimeout(t); m.off('render', on); res(v); };
    const on = () => {
      try { const g = m.getCanvas(), w = Math.min(g.width, 720), o = document.createElement('canvas'); o.width = w; o.height = Math.max(1, Math.round(g.height * w / g.width)); o.getContext('2d').drawImage(g, 0, 0, o.width, o.height); fin(o); }
      catch (e) { fin(null); }
    };
    const t = setTimeout(() => fin(null), 1500);
    m.on('render', on); m.triggerRepaint();
  });
}
/* what a pane can contribute as pixels; null means "draw a title card" */
async function paneShot(v) {
  if (!v) return null;
  if (v.type === 'map' && v.map) {
    const f = await mapFrame(v.map); if (!f) return null; const m = v.map, box = v.el.getBoundingClientRect();
    return { src: f, sw: f.width, sh: f.height, box, after: (c, [x, y, w]) => { (v.st.pins || []).forEach(p => { if (p.minZoom && m.getZoom() < p.minZoom) return; try { const q = m.project(p.ll), s = w / box.width; c.beginPath(); c.arc(x + q.x * s, y + q.y * s, (p.kind && p.kind !== 'dot' ? 4 : 3) * (p.size === 'large' ? 1.4 : 1), 0, 7); c.fillStyle = p.c || '#ff453a'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke(); } catch (e) { } });
      /* free map text: a small dark chip so it reads at thumbnail size */
      (v.st.texts || []).forEach(t => { try { const q = m.project(t.ll), s = w / box.width, fs = Math.max(7, 15 * s); c.font = `600 ${fs}px Inter, sans-serif`; const tw = c.measureText(t.t).width, cx = x + q.x * s, cy = y + q.y * s;
        c.fillStyle = 'rgba(18,18,20,.8)'; c.fillRect(cx - tw / 2 - 3, cy - fs * .7, tw + 6, fs * 1.4); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.t, cx, cy); c.textAlign = 'start'; } catch (e) { } }); } };
  }
  if (v.type === 'board' && v.cv?.width) return { src: v.cv, sw: v.cv.width, sh: v.cv.height, box: v.cv.getBoundingClientRect() };
  if (v.type === 'file') {
    const cv = $('canvas', v.el), im = $('img', v.el), vd = $('video', v.el);
    if (cv?.width) return { src: cv, sw: cv.width, sh: cv.height, box: cv.getBoundingClientRect() };
    if (im?.complete && im.naturalWidth) return { src: im, sw: im.naturalWidth, sh: im.naturalHeight, box: im.getBoundingClientRect() };
    if (vd && vd.readyState >= 2) return { src: vd, sw: vd.videoWidth, sh: vd.videoHeight, box: vd.getBoundingClientRect() };
  }
  return null;
}
/* Wikipedia, notes, web pages and search can't be screenshotted: draw their icon and title */
function drawCard(c, v, kind, x, y, w, h) {
  if (kind === 'empty') return; const m = TYPE_META[kind] || TYPE_META.empty, title = String(v?.title?.() || m.name);
  const g = c.createRadialGradient(x + w / 2, y + h * .35, 0, x + w / 2, y + h * .35, Math.max(w, h) * .8); g.addColorStop(0, '#24242b'); g.addColorStop(1, '#141417');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  const s = clamp(Math.min(w, h) * .26, 12, 40), text = h > s * 2.4 && w > 40, cy = y + h / 2 - (text ? s * .4 : 0);
  c.fillStyle = m.c; roundRect(c, x + w / 2 - s / 2, cy - s / 2, s, s, s * .26); c.fill();
  c.save(); c.translate(x + w / 2 - s * .32, cy - s * .32); c.scale(s * .64 / 24, s * .64 / 24);
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(IP[m.icon] || '')); c.restore();
  if (!text) return; const fs = clamp(w * .07, 7, 12);
  c.font = `600 ${fs}px Inter, -apple-system, system-ui, sans-serif`; c.fillStyle = 'rgba(245,245,247,.88)'; c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillText(ellipsize(c, title, w - 14), x + w / 2, cy + s / 2 + fs * .7);
}
/* a ~320 px JPEG of the visible panes, laid out as on the stage */
async function stageThumb() {
  const st = $('#stage').getBoundingClientRect(); if (st.width < 40 || st.height < 40) return null;
  const k = THUMB_W / st.width, cv = document.createElement('canvas'); cv.width = THUMB_W; cv.height = Math.round(st.height * k);
  const c = cv.getContext('2d'), T = r => [(r.left - st.left) * k, (r.top - st.top) * k, r.width * k, r.height * k];
  c.fillStyle = '#050506'; c.fillRect(0, 0, cv.width, cv.height);
  for (const p of visiblePanes()) {
    const [x, y, w, h] = T(p.el.getBoundingClientRect()); let shot = null;
    try { shot = await paneShot(p.view); } catch (e) { }
    c.save(); roundRect(c, x, y, w, h, 18 * k); c.clip(); c.fillStyle = '#141417'; c.fillRect(x, y, w, h);
    if (shot && readable(shot.src)) { const b = T(shot.box); drawContain(c, shot.src, shot.sw, shot.sh, b); shot.after?.(c, b); }
    else drawCard(c, p.view, p.kind(), x, y, w, h);
    c.restore();
  }
  return new Promise(res => { try { cv.toBlob(b => res(b), 'image/jpeg', .76); } catch (e) { res(null); } });
}

/* thumbnails live in IndexedDB (FileDB) as { id: 'thumb-<scene id>', thumb: <scene id>, blob } */
const Thumbs = {
  urls: new Map(), toks: new Map(),
  key: id => 'thumb-' + id,
  async url(id) {
    if (this.urls.has(id)) return this.urls.get(id);
    const r = await FileDB.get(this.key(id)); if (!r?.blob) return null;
    if (!this.urls.has(id)) this.urls.set(id, URL.createObjectURL(r.blob));
    return this.urls.get(id);
  },
  forget(id) { const u = this.urls.get(id); if (u) URL.revokeObjectURL(u); this.urls.delete(id); },
  async put(id, blob) {
    await FileDB.put({ id: this.key(id), thumb: id, name: '', type: 'image/jpeg', size: blob.size, added: Date.now(), blob });
    this.forget(id); this.urls.set(id, URL.createObjectURL(blob)); this.paint(id); Presenter.thumb(id);
  },
  async del(ids) { for (const id of [].concat(ids)) { this.toks.delete(id); this.forget(id); await FileDB.del(this.key(id)); } },
  async copy(from, to) { const r = await FileDB.get(this.key(from)); if (r?.blob) await this.put(to, r.blob); },
  /* drop thumbnails whose scene no longer exists (deleted elsewhere, older versions, closed tabs) */
  async sweep() {
    const keep = new Set(App.topics.flatMap(t => t.scenes.map(s => s.id)));
    const gone = (await FileDB.all()).filter(r => r.thumb && !keep.has(r.thumb)).map(r => r.thumb);
    if (gone.length) await this.del(gone); return gone.length;
  },
  style(id) { const u = this.urls.get(id); return u ? ` style="background-image:url('${u}')"` : ''; },
  show(n, u) { n.style.backgroundImage = `url('${u}')`; n.classList.add('has'); },
  fill(root) { $$('[data-th]', root).forEach(async n => { if (n.style.backgroundImage) return n.classList.add('has'); const u = await this.url(n.dataset.th); if (u) this.show(n, u); }); },
  paint(id) { const u = this.urls.get(id); if (u) $$(`[data-th="${CSS.escape(id)}"]`).forEach(n => this.show(n, u)); },
  /* wait for the layout animation, maps to finish flying and loading, and PDFs to draw */
  async settle() {
    await sleep(60);
    for (let i = 0; settling() && i < 25; i++) await sleep(80);
    await Promise.all(visiblePanes().map(p => this.ready(p.view)));
    await sleep(120);
  },
  async ready(v) {
    if (v?.type === 'map' && v.map) {
      if (v.drawRun) await Promise.race([v.routesDone, sleep(15000)]);  /* thumbnails show routes complete */
      const m = v.map; if (m.loaded() && !m.isMoving() && m.areTilesLoaded()) return;
      return new Promise(r => { const t = setTimeout(r, 6000); m.once('idle', () => { clearTimeout(t); r(); }); });
    }
    if (v?.type === 'file') for (let i = 0; i < 40 && v.st?.id && (!v.kind || (v.kind === 'pdf' && !$('canvas', v.el)) || (v.kind === 'image' && !$('img', v.el)?.complete)); i++) await sleep(100);
  },
  /* capture the stage for scene `id`; gives up if the presenter has moved on meanwhile */
  async capture(id) {
    const tok = uid(); this.toks.set(id, tok);
    const here = () => this.toks.get(id) === tok && Topics.cur()?.scenes[App.sceneIdx]?.id === id;
    await this.settle(); if (!here()) return false;
    const blob = await stageThumb(); if (!blob || !here()) return false;
    this.toks.delete(id); await this.put(id, blob); return true;
  },
  /* old scenes get a thumbnail the first time they are shown */
  async ensure(id) { if (this.urls.has(id) || this.toks.has(id) || await FileDB.get(this.key(id))) return; return this.capture(id); }
};
/* neutral placeholder: the scene's layout glyph */
const sceneGlyph = s => `<svg class="ph-g" viewBox="0 0 24 24" aria-hidden="true">${LAYOUT_GLYPH[s.layout] || LAYOUT_GLYPH.one}</svg>`;

/* ---------- scene operations (used by the Library, the overview and tests) ---------- */
function moveScene(from, to) {
  const S = Topics.cur()?.scenes; if (!S || from === to || from < 0 || to < 0 || from >= S.length || to >= S.length) return false;
  const cur = S[App.sceneIdx]; S.splice(to, 0, S.splice(from, 1)[0]); if (cur) App.sceneIdx = S.indexOf(cur);
  Topics.save(); saveLive(); Dock.sync(); Library.render(); Overview.render(); return true;
}
function duplicateScene(i) {
  const t = Topics.cur(), src = t?.scenes[i]; if (!src) return null;
  const c = clone(src); c.id = 's' + uid(); c.name = src.name + ' copy';
  t.scenes.splice(i + 1, 0, c); if (App.sceneIdx > i) App.sceneIdx++;
  Thumbs.copy(src.id, c.id); Topics.save(); saveLive(); Dock.sync(); Library.render(); Overview.render();
  toast(tx('Duplicated as scene {0}', i + 2)); return c;
}
function deleteScene(i) {
  const t = Topics.cur(), s = t?.scenes[i]; if (!s) return;
  t.scenes.splice(i, 1); if (App.sceneIdx >= i) App.sceneIdx--;
  Thumbs.del(s.id); Topics.save(); saveLive(); Dock.sync(); Overview.render();
}
function deleteTopic(id) {
  const t = App.topics.find(x => x.id === id); if (!t) return;
  App.topics = App.topics.filter(x => x !== t); if (App.topicId === id) { App.topicId = null; App.sceneIdx = -1; Overview.close(); }
  Thumbs.del(t.scenes.map(s => s.id)); Topics.save(); saveLive(); Dock.sync();
}
/* columns in a CSS grid, from where its items wrap */
function gridCols(g) { const it = [...(g?.children || [])].filter(n => n.offsetParent && !n.classList.contains('dragging')); if (!it.length) return 1; const top = it[0].offsetTop; return it.filter(n => Math.abs(n.offsetTop - top) < 4).length || 1; }

/* ---------- drag scene cards in the Library to reorder (mouse: drag; touch: hold, then drag) ---------- */
function initSceneDrag(L) {
  let d = null;
  const end = () => { if (!d) return; clearTimeout(d.timer); const was = d.on; if (was) { d.card.classList.remove('dragging'); d.card.style.cssText = ''; d.ph.remove(); L.classList.remove('sorting'); } d = null; return was; };
  const start = () => {
    const { card } = d, g = card.parentNode, r = card.getBoundingClientRect(), gr = g.getBoundingClientRect();
    Object.assign(d, { on: true, g, dx: d.x - r.left, dy: d.y - r.top, ph: el('<div class="scard ph" aria-hidden="true"></div>') });
    d.ph.style.height = r.height + 'px'; card.before(d.ph);
    card.classList.add('dragging'); Object.assign(card.style, { width: r.width + 'px', left: r.left - gr.left + 'px', top: r.top - gr.top + 'px' });
    L.classList.add('sorting'); navigator.vibrate?.(8);
  };
  const move = () => {
    const { card, g, ph } = d, gr = g.getBoundingClientRect();
    card.style.left = d.x - d.dx - gr.left + 'px'; card.style.top = d.y - d.dy - gr.top + 'px';
    const over = document.elementFromPoint(d.x, d.y)?.closest('.scard');
    if (over && over !== ph && over !== card && over.parentNode === g) { const r = over.getBoundingClientRect(); g.insertBefore(ph, d.x > r.left + r.width / 2 ? over.nextSibling : over); }
    const sc = $('.lib-b', L), sr = sc.getBoundingClientRect();
    if (d.y < sr.top + 40) sc.scrollTop -= 12; else if (d.y > sr.bottom - 40) sc.scrollTop += 12;
  };
  const drop = () => {
    const { card, g, ph } = d, from = +card.dataset.s, name = card.querySelector('b')?.textContent || 'Scene';
    const to = [...g.children].filter(n => n !== card && n.classList.contains('scard')).indexOf(ph);
    end(); Library.dragEnd = performance.now();
    if (to >= 0 && moveScene(from, to)) toast(tx('Moved “{0}” to position {1}', name, to + 1)); else Library.render();
  };
  L.addEventListener('pointerdown', e => {
    const card = e.target.closest('.scard'); if (!card || card.classList.contains('ph') || e.button > 0 || e.target.closest('.acts,input')) return;
    end(); d = { card, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType === 'touch', on: false };
    if (d.touch) d.timer = setTimeout(() => { if (d && !d.on) start(); }, 320);
  });
  addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; d.x = e.clientX; d.y = e.clientY;
    if (!d.on) { const far = Math.hypot(d.x - d.x0, d.y - d.y0); if (d.touch) { if (far > 8) end(); return; } if (far < 6) return; start(); }
    e.preventDefault(); move();
  }, { passive: false });
  addEventListener('pointerup', e => { if (d?.id !== e.pointerId) return; if (d.on) drop(); else end(); });
  addEventListener('pointercancel', e => { if (d?.id === e.pointerId && end()) Library.render(); });
  /* once a touch drag has started, keep the drawer from scrolling under the finger */
  L.addEventListener('touchmove', e => { if (d?.on) e.preventDefault(); }, { passive: false });
  L.addEventListener('contextmenu', e => { if (d) e.preventDefault(); });
}

/* ---------- scene overview: every scene of the topic as a grid (Shift O) ---------- */
const Overview = {
  sel: 0,
  init() {
    $('#ovX').innerHTML = icon('close'); $('#ovX').onclick = () => this.close();
    $('#overview').addEventListener('pointerdown', e => { if (e.target.id === 'overview' || e.target.classList.contains('ov-h')) this.close(); });
    $('#ovG').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) this.go(+b.dataset.i); });
  },
  isOpen() { return $('#overview').classList.contains('open'); },
  toggle() { return this.isOpen() ? this.close() : this.open(); },
  open() {
    const t = Topics.cur(); if (!t?.scenes.length) return toast('Open a topic with scenes first (B)', 2600);
    Menu.close(); Palette.close(); Help.close();
    $('#overview').classList.add('open'); Idle.hold(true); this.sel = Math.max(0, App.sceneIdx); this.render(); this.focus();
  },
  close() { if (!this.isOpen()) return false; $('#overview').classList.remove('open'); document.activeElement?.blur?.(); Idle.hold(false); return true; },
  render() {
    if (!this.isOpen()) return; const t = Topics.cur(); if (!t?.scenes.length) return this.close();
    const had = $('#overview').contains(document.activeElement);
    $('#ovT').textContent = t.name;
    $('#ovS').textContent = txn(t.scenes.length, '1 scene', '{0} scenes') + (App.sceneIdx >= 0 ? ' · ' + tx('on scene {0}', App.sceneIdx + 1) : '');
    $('#ovG').innerHTML = t.scenes.map((s, i) => { const on = i === App.sceneIdx; return `<button class="ovc${on ? ' on' : ''}" data-i="${i}" aria-label="${esc(tx(on ? 'Scene {0}: {1}, current' : 'Scene {0}: {1}', i + 1, s.name))}"><i class="th" data-th="${esc(s.id)}"${Thumbs.style(s.id)}>${sceneGlyph(s)}</i><span class="ovn"><span class="n">${i + 1}</span><b>${esc(s.name)}</b></span></button>`; }).join('');
    Thumbs.fill($('#ovG'));
    this.sel = clamp(this.sel, 0, t.scenes.length - 1); if (had) this.focus();
  },
  focus() { const b = $(`#ovG [data-i="${this.sel}"]`); if (!b) return; b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); },
  go(i) { this.close(); if (i !== App.sceneIdx) goScene(i); },
  /* all keys come here while the overview is open (see onKey) */
  key(e) {
    const k = e.key, n = Topics.cur()?.scenes.length || 0, f = document.activeElement?.closest?.('#ovG [data-i]');
    if (f) this.sel = +f.dataset.i;
    if (k === 'Escape' || (e.shiftKey && !e.metaKey && !e.ctrlKey && k.toLowerCase() === 'o')) { e.preventDefault(); return this.close(); }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const c = gridCols($('#ovG')), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c, PageDown: 1, PageUp: -1, Home: -n, End: n }[k];
    if (d) { e.preventDefault(); this.sel = clamp(this.sel + d, 0, n - 1); return this.focus(); }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); return this.go(this.sel); }
  }
};

/* ---------- per-scene flight style (scene.fly: slow / normal / cut; no value = normal) ---------- */
const FLY_NAMES = { slow: 'Flight: slow', normal: 'Flight: normal', cut: 'Flight: cut' };
function setSceneFly(i, v) {
  const sc = Topics.cur()?.scenes[i]; if (!sc) return;
  if (v === 'normal') delete sc.fly; else sc.fly = v;
  Topics.save(); Library.render(); Overview.render();
}
function flyMenu(anchor, i) {
  const sc = Topics.cur()?.scenes[i]; if (!sc) return; const cur = sc.fly || 'normal';
  Menu.open(anchor, [{ label: 'How maps reach this scene' },
    { id: 'slow', text: 'Slow flight', on: cur === 'slow' }, { id: 'normal', text: 'Normal flight', on: cur === 'normal' }, { id: 'cut', text: 'Cut (no flight)', on: cur === 'cut' }],
    v => { setSceneFly(i, v); toast(tx('Scene {0}: {1}', i + 1, tx(FLY_NAMES[v]))); });
}

/* ---------- handout: the topic printed, one page per scene (thumbnail, name, notes); the browser's Print saves it as PDF ---------- */
const Handout = {
  async build(t = Topics.cur()) {
    let h = $('#handout'); if (!h) { h = document.createElement('div'); h.id = 'handout'; document.body.appendChild(h); }
    const n = t.scenes.length, urls = await Promise.all(t.scenes.map(s => Thumbs.url(s.id)));
    h.innerHTML = t.scenes.map((s, i) => `<section class="ho-p">
      <header><span translate="no">${esc(t.name)}</span><span>${esc(tx('Scene {0} of {1}', i + 1, n))}</span></header>
      <div class="ho-th${urls[i] ? '' : ' ho-ph'}">${urls[i] ? `<img src="${urls[i]}" alt="">` : sceneGlyph(s)}</div>
      <h2 translate="no">${esc(s.name)}</h2>
      ${s.notes?.trim() ? `<div class="ho-n" translate="no">${esc(s.notes.trim())}</div>` : ''}
    </section>`).join('');
    await Promise.all($$('img', h).map(i => i.decode().catch(() => { })));
    return h;
  },
  /* scenes without a picture: offer to visit them first (current topic only), else print with layout glyphs */
  async print(t = Topics.cur(), anchor, force) {
    if (!t) return toast('Open a topic first');
    if (!t.scenes.length) return toast('This topic has no scenes yet');
    if (this.busy) return;
    await Promise.all(t.scenes.map(s => Thumbs.url(s.id)));
    const miss = t.scenes.filter(s => !Thumbs.urls.has(s.id)).length;
    if (miss && !force && t === Topics.cur()) {
      const at = anchor || [$('#lib [data-a=handout]'), $('#dock')].find(n => n?.offsetParent);
      if (at) return Menu.open(at, [{ label: txn(miss, '1 scene has no picture yet', '{0} scenes have no picture yet') }, { id: 'make', text: 'Make pictures first', icon: 'print' }, { id: 'print', text: 'Print without them' }],
        id => id === 'make' ? this.makePics(t) : this.print(t, null, true));
    }
    await this.build(t);
    const done = () => { document.body.classList.remove('printing'); $('#handout')?.replaceChildren(); window.removeEventListener('afterprint', done); };
    document.body.classList.add('printing'); window.addEventListener('afterprint', done);
    if (miss && !force) toast(txn(miss, '1 scene has no picture yet; show it once to make one', '{0} scenes have no picture yet; show them once to make one'));
    try { window.print(); } catch (e) { done(); toast('Printing is blocked here'); }
  },
  /* show each scene without a picture (no flights), wait for its thumbnail, come back, then print */
  async makePics(t) {
    const back = App.sceneIdx, todo = t.scenes.map((s, i) => Thumbs.urls.has(s.id) ? -1 : i).filter(i => i >= 0);
    this.busy = true; Library.toggle(false); let k = 0, ok = true;
    try {
      for (const i of todo) {
        toast(tx('Making pictures {0} of {1}', ++k, todo.length), 60000);
        await goScene(i, false);
        if (Topics.cur() !== t || App.sceneIdx !== i) { ok = false; break; }
      }
    } finally { this.busy = false; }
    if (!ok) return toast('Stopped making pictures');
    goScene(back < 0 ? 0 : back, false); toast('Pictures ready', 1200);
    return this.print(t, null, true);
  }
};

/* 75-presenter.js */
/* ---------- speaker notes: plain text on each scene (scene.notes, optional) ---------- */
const Notes = {
  sid: null,
  isOpen() { return $('#notes').classList.contains('open'); },
  scene() { return Topics.cur()?.scenes[App.sceneIdx] || null; },
  init() {
    const n = $('#notes'), ta = $('#notesIn');
    $('#notesX').innerHTML = icon('close'); $('#notesX').onclick = () => this.close();
    const save = debounce(() => this.save(), 350);
    ta.addEventListener('input', save);
    ta.addEventListener('blur', () => this.save());
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } });
    n.addEventListener('pointerdown', e => e.stopPropagation());
  },
  toggle(on = !this.isOpen()) { on ? this.open() : this.close(); },
  open() { if (this.isOpen()) return $('#notesIn').focus(); Menu.close(); $('#notes').classList.add('open'); Idle.hold(true); this.sid = null; this.sync(); if (this.scene()) setTimeout(() => $('#notesIn').focus(), 30); Dock.sync(); },
  close() { if (!this.isOpen()) return false; this.save(); $('#notes').classList.remove('open'); $('#notesIn').blur(); Idle.hold(false); Dock.sync(); return true; },
  /* write the textarea into the scene it was opened for */
  save() {
    const t = Topics.cur(), sc = t?.scenes.find(s => s.id === this.sid); if (!sc) return;
    const v = $('#notesIn').value.replace(/\s+$/, '');
    if ((sc.notes || '') === v) return;
    if (v) sc.notes = v; else delete sc.notes;
    Topics.save(); Presenter.push();
  },
  /* follow the current scene; never overwrite what is being typed into the same scene */
  sync() {
    if (!this.isOpen()) return;
    const sc = this.scene(), ta = $('#notesIn'), t = Topics.cur();
    if (sc?.id === this.sid) return;
    if (this.sid) this.save();
    this.sid = sc?.id || null;
    ta.value = sc?.notes || ''; ta.disabled = !sc;
    ta.placeholder = sc ? 'What to say on this scene. Shown large in the presenter view.' : 'Notes belong to a scene. Save this view as a scene (S) first.';
    $('#notesT').textContent = sc ? `${tx('Notes')} · ${App.sceneIdx + 1}. ${sc.name}` : tx('Speaker notes');
    $('#notesS').textContent = sc ? `${t.name} · ${tx('saved with the scene')}` : tx('No scene open');
  }
};

/* ---------- presenter view: a second window that follows the stage ---------- */
const PV_CHANNEL = 'stage-presenter';
const Presenter = {
  ch: null, win: null,
  init() {
    if (!('BroadcastChannel' in window)) return;
    this.ch = new BroadcastChannel(PV_CHANNEL);
    this.ch.onmessage = e => {
      const m = e.data || {};
      if (m.type === 'hello') this.push();
      else if (m.type === 'next' || m.type === 'prev') this.step(m.type === 'next' ? 1 : -1, !!m.key);
      else if (m.type === 'notes') this.setNotes(m.sid, m.text);
      else if (m.type === 'dur') this.setDur(m.tid, m.min);
    };
    addEventListener('pagehide', () => this.ch?.postMessage({ type: 'bye' }));
  },
  /* a clicker key flips PDF pages first, exactly like it does on the stage; buttons always change scene */
  step(d, viaKey) {
    const f = App.panes[App.focus], v = f?.visible ? f.view : null;
    if (viaKey && v?.type === 'file' && v.key({ key: d > 0 ? 'PageDown' : 'PageUp' })) return;
    stepScene(d);
  },
  /* notes typed in the presenter window, written into the scene they belong to (by id, so a scene change mid-typing is safe) */
  setNotes(sid, text) {
    const sc = App.topics.flatMap(t => t.scenes).find(s => s.id === sid); if (!sc) return;
    const v = String(text ?? '').replace(/\s+$/, '');
    if ((sc.notes || '') === v) return;
    if (v) sc.notes = v; else delete sc.notes;
    if (Notes.isOpen() && Notes.sid === sid && document.activeElement !== $('#notesIn')) $('#notesIn').value = v;
    Topics.save(); this.push();
  },
  /* target talk length of a topic, in minutes (0 = none) */
  setDur(tid, min) {
    const t = App.topics.find(x => x.id === tid); if (!t) return;
    const v = clamp(Math.round(+min || 0), 0, 600);
    if (v) t.dur = v; else delete t.dur;
    Topics.save(); this.push();
  },
  state() {
    const t = Topics.cur(), S = t?.scenes || [], i = App.sceneIdx, sc = S[i], nx = sc ? S[i + 1] : S[0];
    return { type: 'state', topic: t ? t.name : null, tid: t?.id || null, dur: t?.dur || 0, idx: sc ? i : -1, count: S.length, sid: sc?.id || null, layout: sc?.layout || null, name: sc ? sc.name : null, notes: sc?.notes || '', next: nx?.name ?? null, nextId: nx?.id || null, nextLayout: nx?.layout || null, prev: sc ? S[i - 1]?.name ?? null : null };
  },
  push() { try { this.ch?.postMessage(this.state()); } catch (e) { } },
  /* a scene thumbnail was (re)drawn: the presenter window reloads it from FileDB */
  thumb(id) { try { this.ch?.postMessage({ type: 'thumb', id }); } catch (e) { } },
  open() {
    if (!this.ch) return toast('The presenter view needs a newer browser');
    if (DESKTOP?.openPresenter) { DESKTOP.openPresenter(); return; }
    if (this.win && !this.win.closed) { this.win.focus(); return; }
    const w = Math.min(1200, screen.availWidth), h = Math.min(780, screen.availHeight);
    this.win = window.open(location.pathname + location.search + '#presenter', 'stage-presenter', `popup=yes,width=${w},height=${h}`);
    if (!this.win) return toast('Allow pop-ups for this site to open the presenter view', 3200);
    toast('Presenter view opened. Drag it to your laptop screen', 3000);
  }
};

/* the presenter window itself (index.html#presenter): no panes, no maps, just the speaker's script */
const IS_PRESENTER = location.hash === '#presenter';
const PresenterWin = {
  st: null, run: true, acc: 0, t0: 0, z: 1, alive: false, esid: null, typed: 0,
  boot() {
    I18n.init(); document.title = tx('Stage · Presenter'); document.body.classList.add('pv');
    this.z = clamp(+store.get('pvz', 1) || 1, .6, 2);
    const ib = (id, ic, t) => `<button class="ib" id="${id}" title="${t}" aria-label="${t}">${icon(ic)}</button>`;
    document.body.append(el(`<div id="pv">
      <header class="pv-top"><div class="pv-where"><span id="pvDot" class="pv-dot" title="Connection to the stage"></span><span id="pvTopic" translate="no">${tx('Waiting for Stage…')}</span><b id="pvCount"></b></div>
        <div class="pv-tools">${ib('pvEdit', 'edit', 'Edit the notes (E)')}${ib('pvSmaller', 'minus', 'Smaller notes (−)')}${ib('pvBigger', 'plus', 'Bigger notes (+)')}<span class="sep"></span>
          <span id="pvTime" class="pv-time" title="Elapsed time">0:00</span><button id="pvGoal" class="pv-goal" title="Target duration of this topic" aria-label="Target duration"></button><input id="pvGoalIn" class="pv-goal-in" type="number" min="0" max="600" step="1" inputmode="numeric" title="Target in minutes (0 = none). Enter to keep, Esc to cancel" aria-label="Target in minutes" hidden>
          ${ib('pvPause', 'pause', 'Pause the timer (T)')}${ib('pvReset', 'reset', 'Reset the timer')}</div></header>
      <main class="pv-main glass"><div class="pv-text"><h1 id="pvName" translate="no"></h1><div id="pvNotes" class="pv-notes" translate="no"></div><textarea id="pvEditIn" class="pv-notes pv-edit" spellcheck="true" aria-label="Notes for this scene" hidden></textarea></div>
        <div id="pvNow" class="th pv-now" title="This scene"></div></main>
      <footer class="pv-foot"><button class="btn pv-big" id="pvPrev" title="Previous scene (←)">${icon('prev')}<span>Previous</span></button>
        <div class="pv-next glass"><div id="pvNextTh" class="th" aria-hidden="true"></div><div class="pv-nt"><small>Next</small><b id="pvNextName"></b></div></div>
        <button class="btn blue pv-big" id="pvNext" title="Next scene (→)"><span>Next</span>${icon('next')}</button></footer></div>`));
    this.ch = new BroadcastChannel(PV_CHANNEL);
    this.ch.onmessage = e => {
      const m = e.data || {};
      if (m.type === 'state') { this.alive = true; this.render(m); }
      else if (m.type === 'bye') { this.alive = false; this.render(null); }
      else if (m.type === 'thumb') { FileDB.forget(Thumbs.key(m.id)); Thumbs.forget(m.id); this.thumbs(true); }
    };
    const send = (type, key) => { this.ch.postMessage({ type, key }); if (!this.alive) toast('The stage is not open. Open Stage in another window'); };
    $('#pvNext').onclick = () => send('next'); $('#pvPrev').onclick = () => send('prev');
    $('#pvPause').onclick = () => this.pause(); $('#pvReset').onclick = () => this.reset();
    $('#pvBigger').onclick = () => this.zoom(.1); $('#pvSmaller').onclick = () => this.zoom(-.1);
    $('#pvEdit').onclick = () => this.edit(!this.esid);
    const ta = $('#pvEditIn');
    ta.addEventListener('input', () => { clearTimeout(this.typed); this.typed = setTimeout(() => this.sendNotes(), 350); });
    ta.addEventListener('blur', () => this.sendNotes());
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); this.edit(false); } });
    $('#pvGoal').onclick = () => this.goal(true);
    const gi = $('#pvGoalIn');
    gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.goal(false, true); } else if (e.key === 'Escape') { e.preventDefault(); this.goal(false); } });
    gi.addEventListener('blur', () => this.goal(false, true));
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('textarea,input')) return;
      const k = e.key;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); send('next', true); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); send('prev', true); }
      else if (k.toLowerCase() === 't') this.pause();
      else if (k.toLowerCase() === 'e') { e.preventDefault(); this.edit(true); }
      else if (k === '+' || k === '=') this.zoom(.1);
      else if (k === '-') this.zoom(-.1);
    });
    this.t0 = performance.now(); setInterval(() => this.tick(), 250); this.tick();
    this.zoom(0); this.render(null);
    this.ch.postMessage({ type: 'hello' });
  },
  /* notes editing: the textarea belongs to one scene (esid); the main window saves by that id */
  edit(on) {
    const ta = $('#pvEditIn'), n = $('#pvNotes');
    if (on) {
      if (!this.st?.sid) return toast('Notes belong to a scene. Open a scene on the stage first');
      if (this.esid !== this.st.sid) { this.sendNotes(); this.esid = this.st.sid; ta.value = this.st.notes; }
      ta.hidden = false; n.hidden = true; ta.focus();
    } else {
      this.sendNotes(); this.esid = null; ta.hidden = true; n.hidden = false; ta.blur();
    }
    const b = $('#pvEdit'); b.classList.toggle('on', !!this.esid); b.innerHTML = icon(this.esid ? 'check' : 'edit');
    b.title = this.esid ? 'Done editing (Esc)' : 'Edit the notes (E)'; b.setAttribute('aria-label', b.title);
  },
  sendNotes() {
    clearTimeout(this.typed); if (!this.esid) return;
    const v = $('#pvEditIn').value;
    this.ch.postMessage({ type: 'notes', sid: this.esid, text: v });
    if (this.st?.sid === this.esid) this.st.notes = v.replace(/\s+$/, '');
  },
  /* target duration of the topic, typed in minutes; stored on the topic by the main window */
  goal(on, keep) {
    const b = $('#pvGoal'), gi = $('#pvGoalIn');
    if (on) {
      if (!this.st?.tid) return toast('Open a topic on the stage to give it a target time');
      gi.value = this.st.dur || ''; gi.hidden = false; b.hidden = true; gi.focus(); gi.select(); return;
    }
    if (gi.hidden) return;
    gi.hidden = true; b.hidden = false;
    if (keep && this.st?.tid) { const v = clamp(Math.round(+gi.value || 0), 0, 600); if (v !== (this.st.dur || 0)) { this.st.dur = v; this.ch.postMessage({ type: 'dur', tid: this.st.tid, min: v }); } }
    this.tick();
  },
  /* thumbnails of the current and next scene, from the same FileDB the stage writes */
  thumbs(force) {
    const s = this.st, set = async (n, id, layout) => {
      const k = (id || '') + '|' + (layout || '');
      if (!force && n.dataset.k === k) return;
      n.dataset.k = k; n.innerHTML = id ? sceneGlyph({ layout }) : ''; n.style.backgroundImage = ''; n.classList.remove('has');
      const u = id ? await Thumbs.url(id) : null;
      if (u && n.dataset.k === k) Thumbs.show(n, u);
    };
    set($('#pvNow'), s?.sid, s?.layout); set($('#pvNextTh'), s?.nextId, s?.nextLayout);
    $('#pvNow').hidden = !s?.sid; $('#pvNextTh').hidden = !s?.nextId;
  },
  elapsed() { return this.acc + (this.run ? performance.now() - this.t0 : 0); },
  tick() {
    const s = Math.floor(this.elapsed() / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0');
    $('#pvTime').textContent = h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
    const d = (this.st?.dur || 0) * 60, b = $('#pvGoal'), t = $('#pvTime');
    t.classList.toggle('over', !!d && s >= d); t.classList.toggle('warn', !!d && s < d && s >= d * .9);
    b.textContent = d ? `/ ${this.st.dur} min` : 'Target'; b.classList.toggle('set', !!d);
    b.hidden = !this.st?.tid || !$('#pvGoalIn').hidden;
    t.title = d ? (s >= d ? 'Over the target time' : tx('Elapsed time · {0} min left of {1}', Math.ceil((d - s) / 60), this.st.dur)) : 'Elapsed time';
  },
  pause() {
    if (this.run) { this.acc += performance.now() - this.t0; this.run = false; } else { this.t0 = performance.now(); this.run = true; }
    const b = $('#pvPause'); b.innerHTML = icon(this.run ? 'pause' : 'play'); b.title = this.run ? 'Pause the timer (T)' : 'Start the timer (T)'; b.setAttribute('aria-label', b.title);
    $('#pvTime').classList.toggle('paused', !this.run); this.tick();
  },
  reset() { this.acc = 0; this.t0 = performance.now(); this.tick(); },
  zoom(d) { this.z = clamp(Math.round((this.z + d) * 10) / 10, .6, 2); $('#pv').style.setProperty('--pvz', this.z); if (d) store.set('pvz', this.z); },
  render(s) {
    const prevName = this.st?.name, prevIdx = this.st?.idx; this.st = s;
    $('#pvDot').classList.toggle('on', !!s);
    this.thumbs(); this.tick();
    if (this.esid && s?.sid !== this.esid) { const keep = !!s?.sid; this.edit(false); if (keep) this.edit(true); }
    $('#pvEdit').disabled = !s?.sid;
    const name = $('#pvName'), notes = $('#pvNotes');
    if (!s) { $('#pvTopic').textContent = tx('Waiting for Stage…'); $('#pvCount').textContent = ''; name.textContent = tx('Open Stage in another window'); notes.textContent = tx('This window follows the stage: it shows the scene, your notes and what comes next.'); notes.classList.add('is-blank'); $('#pvNextName').textContent = tx('—'); $('#pvPrev').disabled = $('#pvNext').disabled = true; return; }
    $('#pvTopic').textContent = s.topic || tx('Free stage');
    $('#pvCount').textContent = s.idx >= 0 ? tx('Scene {0} of {1}', s.idx + 1, s.count) : s.topic ? txn(s.count, '1 scene', '{0} scenes') : '';
    name.textContent = s.name || tx(s.topic ? 'Not on a scene' : 'No topic open');
    notes.textContent = s.notes || tx(s.idx >= 0 ? 'No notes for this scene. Press E to write them here, or ⇧N on the stage.' : 'Open a topic in the Library (B) on the stage.');
    notes.classList.toggle('is-blank', !s.notes);
    $('#pvNextName').textContent = s.next || (s.idx >= 0 ? tx('End of the topic') : '—');
    $('#pvPrev').disabled = !s.prev; $('#pvNext').disabled = !s.next;
    if ((s.idx !== prevIdx || s.name !== prevName) && !reduceMotion()) {
      const m = $('.pv-main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
      notes.scrollTop = 0;
    } else if (s.idx !== prevIdx) notes.scrollTop = 0;
  }
};

/* 80-samples.js */
/* ---------- sample topics: geography, geopolitics, history (edit or delete freely) ---------- */
function sampleTopics() {
  const M = o => Object.assign(defaultState('map'), o);
  const W = (title, extra) => Object.assign({ type: 'wiki', lang: 'en', title, scroll: 0, z: 1 }, extra);
  const N = text => ({ type: 'note', text });
  const S = (name, layout, panes, ratios) => ({ id: 's' + uid(), name, layout, ratios: ratios || { focus: .64, two: .5 }, panes });
  const T = (name, scenes) => ({ id: 't' + uid(), sample: true, name, scenes });
  const pin = (ll, label, c = '#ff453a', o) => ({ ll, label, c, ...o });

  /* Red Sea */
  const suez = [[122.2, 30.9], [121.5, 25.8], [118.8, 23.2], [114.5, 19.5], [109.5, 10.5], [104.8, 2.0], [104.4, 1.3], [103.8, 1.18], [101.5, 2.7], [98.0, 5.8], [94.5, 6.0], [80.6, 5.4], [65.0, 12.0], [54.5, 13.0], [45.0, 12.0], [43.6, 12.42], [43.37, 12.58], [42.4, 13.5], [40.5, 16.5], [38.5, 20.5], [36.2, 24.5], [33.9, 27.6], [33.2, 28.3], [32.6, 29.6], [32.565, 29.94], [32.5, 30.1], [32.42, 30.25], [32.37, 30.38], [32.33, 30.52], [32.29, 30.58], [32.31, 30.75], [32.32, 31.0], [32.32, 31.4], [28.0, 33.2], [21.0, 34.6], [14.6, 36.3], [11.2, 37.4], [6.0, 37.6], [0.0, 37.0], [-5.0, 35.95], [-6.3, 36.0], [-9.3, 36.8], [-9.9, 39.5], [-9.8, 43.2], [-5.6, 48.6], [-2.0, 49.9], [1.4, 50.9], [3.5, 51.8], [4.0, 51.98]];
  const cape = [[80.6, 5.4], [72.0, -8.0], [62.0, -28.0], [46.0, -33.5], [30.0, -36.0], [20.0, -37.0], [16.5, -34.0], [5.0, -15.0], [-12.0, 3.0], [-20.5, 15.0], [-16.0, 24.0], [-19.0, 27.0], [-15.0, 31.5], [-10.5, 36.8], [-9.9, 39.5]];
  const seaRoutes = [{ pts: suez, c: '#0a84ff', dash: false }, { pts: cape, c: '#ffd60a', dash: true }];
  const drawOn = (rs, which = [0, 1]) => rs.map((r, i) => which.includes(i) ? { ...r, anim: true } : r);
  const seaPins = [pin([121.47, 31.23], 'Shanghai', undefined, { kind: 'port' }), pin([103.82, 1.35], 'Singapore', undefined, { kind: 'port' }), pin([43.38, 12.58], 'Bab-el-Mandeb', '#ffd60a', { kind: 'chokepoint', size: 'large' }), pin([32.35, 30.6], 'Suez Canal', '#0a84ff', { kind: 'chokepoint', size: 'large' }), pin([18.47, -34.36], 'Cape of Good Hope', '#ffd60a', { kind: 'star' }), pin([4.48, 51.92], 'Rotterdam', undefined, { kind: 'port' })];

  /* Black Sea */
  const bsPaint = { '642': '#0a84ff', '100': '#0a84ff', '792': '#0a84ff', '804': '#ffd60a', '643': '#ff453a', '268': '#30d158' };
  const straits = [[29.15, 41.3], [29.08, 41.18], [29.03, 41.08], [28.99, 41.0], [28.7, 40.85], [27.8, 40.7], [26.85, 40.48], [26.6, 40.33], [26.38, 40.15], [26.18, 40.03], [25.8, 39.9]];

  /* EU */
  const EU = ['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '470', '528', '616', '620', '642', '703', '705', '724', '752'];
  const euPaint = Object.fromEntries(EU.map(c => [c, '#0a84ff']));

  /* Silk Road */
  const silk = [[108.94, 34.34], [103.83, 36.06], [94.66, 40.14], [87.6, 42.9], [75.99, 39.47], [71.3, 40.0], [66.97, 39.65], [64.42, 39.77], [62.19, 37.66], [51.4, 35.7], [44.37, 33.31], [36.16, 36.2], [28.98, 41.01]];
  const silkPins = [pin([108.94, 34.34], "Chang'an (Xi'an)", '#ffd60a'), pin([94.66, 40.14], 'Dunhuang', '#ffd60a'), pin([75.99, 39.47], 'Kashgar', '#ffd60a'), pin([66.97, 39.65], 'Samarkand', '#ffd60a'), pin([44.37, 33.31], 'Baghdad', '#ffd60a'), pin([28.98, 41.01], 'Constantinople', '#ffd60a')];
  const tl = (i, year, text, up) => { const x = 130 + i * 134 - 50; return [{ t: 'text', c: '#0a84ff', w: 46, s: year, p: [[x, up ? 470 : 650]] }, { t: 'text', c: '#1c1c1e', w: 28, s: text, p: [[x, up ? 360 : 730]] }]; };
  const timeline = { type: 'board', bg: 'timeline', strokes: [{ t: 'text', c: '#1c1c1e', w: 56, s: 'The Silk Road in four dates', p: [[110, 150]] }, ...tl(0, '138 BC', 'Han envoy Zhang Qian\nsets out west', true), ...tl(3, '1271', 'Marco Polo\nsets out', false), ...tl(6, '1453', 'Ottomans take\nConstantinople', true), ...tl(9, '1877', 'Richthofen coins\n“Silk Road”', false)] };

  return [
    T('Red Sea shipping', [
      S('Two sea roads, Asia to Europe', 'focus', [M({ place: 'Asia to Europe', cam: { center: [62, 18], zoom: 2.25, bearing: 0, pitch: 0, h: 880 }, routes: drawOn(seaRoutes), pins: seaPins }), N('# Two sea roads from Asia to Europe\n- **Via Suez:** the Red Sea, then the canal\n- **Around Africa:** past the Cape of Good Hope\n- The Cape road is thousands of km longer\n\n==Choke point:== Bab-el-Mandeb, between Yemen and Djibouti'), W('Suez Canal')]),
      S('Bab-el-Mandeb', 'two', [M({ style: 'satellite', place: 'Bab-el-Mandeb', cam: { center: [43.35, 12.62], zoom: 8.1, bearing: -20, pitch: 50, h: 785 }, routes: seaRoutes, pins: [pin([43.62, 12.86], 'Yemen', undefined, { minZoom: 6 }), pin([43.18, 12.36], 'Djibouti', undefined, { minZoom: 6 })] }), W('Bab-el-Mandeb')]),
      S('The Suez Canal', 'two', [M({ style: 'satellite', place: 'Suez Canal', cam: { center: [32.42, 30.45], zoom: 8.3, bearing: 0, pitch: 45, h: 785 }, routes: seaRoutes, pins: [pin([32.3, 31.26], 'Port Said', '#0a84ff'), pin([32.27, 30.6], 'Ismailia', '#0a84ff'), pin([32.55, 29.97], 'Suez', '#0a84ff')] }), W('Suez Canal')]),
      S('The long way round', 'focus', [M({ place: 'Around Africa', cam: { center: [32, -2], zoom: 2.15, bearing: 0, pitch: 0, h: 880 }, routes: drawOn(seaRoutes, [1]), pins: seaPins }), W('Cape of Good Hope')])
    ]),
    T('The Black Sea', [
      S('Six countries, one sea', 'focus', [M({ place: 'Black Sea', cam: { center: [34, 44.3], zoom: 4.5, bearing: 0, pitch: 0, h: 880 }, paint: bsPaint }), N('# The Black Sea\n- Six countries on its shores\n- **Blue:** NATO members Romania, Bulgaria and Turkey\n- One way out to the oceans: the ==Bosporus==')]),
      S('The Bosporus', 'two', [M({ style: 'satellite', place: 'Bosporus', cam: { center: [29.05, 41.1], zoom: 10, bearing: 20, pitch: 50, h: 785 }, pins: [pin([28.98, 41.01], 'Istanbul'), pin([29.12, 41.22], 'To the Black Sea', '#0a84ff')] }), W('Bosporus')]),
      S('Who controls the straits', 'focus', [M({ place: 'Turkish Straits', cam: { center: [27.6, 40.7], zoom: 6.2, bearing: 0, pitch: 0, h: 880 }, routes: [{ pts: straits, c: '#ffd60a', dash: false, arrow: true }], texts: [{ ll: [30.4, 43.1], t: 'Black Sea', c: '#ffffff' }, { ll: [24.9, 39.2], t: 'Aegean Sea', c: '#ffffff' }], pins: [pin([29.05, 41.12], 'Bosporus', '#ffd60a'), pin([26.45, 40.2], 'Dardanelles', '#ffd60a')] }), N('# Montreux Convention, 1936\n- Turkey controls the straits\n- Merchant ships pass freely in peacetime\n- ==Limits== on warships, above all from outside the Black Sea'), W('Montreux Convention Regarding the Regime of the Straits')]),
      S('Crimea', 'two', [M({ style: 'satellite', place: 'Crimea', cam: { center: [34.2, 45.1], zoom: 7.2, bearing: 0, pitch: 30, h: 785 }, pins: [pin([33.52, 44.62], 'Sevastopol'), pin([36.55, 45.3], 'Kerch Strait', '#0a84ff')] }), W('Crimea')])
    ]),
    T('The European Union', [
      S('Who is in', 'focus', [M({ place: 'European Union', cam: { center: [14, 50], zoom: 2.9, bearing: 0, pitch: 0, h: 880 }, paint: euPaint }), N('# The European Union\n- 27 member countries\n- Newest member: Croatia, 2013\n- The UK left in 2020'), W('European Union')]),
      S('Read more', 'two', [M({ style: 'night', place: 'European Union', cam: { center: [12, 49], zoom: 3.2, bearing: -8, pitch: 30, h: 785 }, paint: euPaint }), W('European Union')])
    ]),
    T('The Silk Road', [
      S('Across Asia', 'focus', [M({ place: 'Silk Road', cam: { center: [70, 38], zoom: 3.1, bearing: 0, pitch: 0, h: 880 }, routes: [{ pts: silk, c: '#ffd60a', dash: false }], pins: silkPins }), W('Silk Road')]),
      S('Four dates', 'one', [timeline]),
      S('Samarkand', 'two', [M({ style: 'satellite', place: 'Registan, Samarkand', cam: { center: [66.9757, 39.6548], zoom: 16, bearing: 0, pitch: 55, h: 785 }, pins: [pin([66.9757, 39.6548], 'Registan')] }), W('Samarkand')])
    ])
  ];
}

/* 90-main.js */
/* ---------- start ---------- */
const SITE = 'https://radubasa.github.io/stage/';
function boot() {
  const stage = $('#stage');
  App.panes = [0, 1, 2].map(i => { const p = new PaneHost(i); stage.append(p.el); return p; });
  App.lang = store.get('lang', 'en'); Theme.init(); I18n.init();
  App.topics = store.get('topics', null);
  const first = !App.topics; if (first) { App.topics = sampleTopics(); Topics.save(); }
  if (!IS_MAC) { $$('#help kbd, .empty kbd').forEach(k => k.textContent = k.textContent.replace('⌘', 'Ctrl+')); $$('[title]').forEach(n => n.title = n.title.replace(/⌘/g, 'Ctrl+')); }
  Dock.init(); Palette.init(); Library.init(); Ink.init(); Notes.init(); Presenter.init(); Overview.init(); initDrop();
  $('#helpOk').onclick = () => Help.close();
  $('#help').addEventListener('pointerdown', e => { if (e.target.id === 'help') Help.close(); });
  $('#bannerX').innerHTML = icon('close'); $('#bannerX').onclick = () => { $('#banner').classList.remove('show'); document.body.classList.remove('has-banner'); };
  const live = store.get('live', null);
  if (live && Array.isArray(live.panes)) {
    App.layout = LAYOUTS[live.layout] ? live.layout : 'focus'; Object.assign(App.ratios, live.ratios || {});
    App.topicId = App.topics.some(t => t.id === live.topicId) ? live.topicId : null; App.sceneIdx = App.topicId ? live.sceneIdx ?? -1 : -1;
    relayout(); App.panes.forEach((p, i) => p.set(live.panes[i] || { type: 'empty' })); setFocus(live.focus || 0);
  } else if (App.topics[0]?.scenes.length) { App.topicId = App.topics[0].id; relayout(); goScene(0, false); }
  else { relayout(); App.panes[0].set(defaultState('map')); App.panes[1].set(defaultState('note')); }
  App.panes.forEach(p => p.refresh()); Dock.sync();
  addEventListener('resize', debounce(relayout, 60));
  addEventListener('keydown', onKey);
  ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, e => { Idle.over = !!e.target?.closest?.('.chrome,.menu,.sugg'); Idle.poke(); }, { passive: true }));
  Idle.poke();
  const touch = matchMedia('(pointer: coarse)').matches;
  if (first) setTimeout(() => toast(touch ? 'Welcome. Tap › in the bar below to step through the sample topic' : tx('Welcome. Press → to step through the sample, ⌘K to search, ? for shortcuts'), 5200), 900);
  DESKTOP?.onOpenUrl?.(u => openUrl(u));
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !DESKTOP && !/claudeusercontent|claude\.ai/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
  checkNet();
  setTimeout(() => Thumbs.sweep(), 5000);
}
async function checkNet() {
  const libs = !!window.maplibregl;
  try { await getJSON('https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', 6000); NET.ok = true; }
  catch (e) { NET.ok = false; }
  if (!NET.ok || !libs) {
    const preview = libs && navigator.onLine && !DESKTOP && location.protocol === 'https:' && !/github\.io$/.test(location.hostname);
    $('#bannerTxt').innerHTML = preview ? `${tx('This preview can’t reach the internet. Open the full app at')} <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a>` : libs ? 'Can’t reach the internet right now: satellite, street maps, search and Wikipedia are off until it’s back.' : 'No internet connection: maps, search and Wikipedia need one.';
    $('#banner').classList.add('show'); document.body.classList.add('has-banner');
    App.panes.forEach(p => { p.view?.syncToolbar?.(); if (p.view?.type === 'map' && /atlas|night/.test(p.view.st.style)) p.view.swapStyle(); });
  }
}
if (IS_PRESENTER) PresenterWin.boot(); else boot();

window.Stage = { App, Topics, I18n, tx, txn, worldFC, bordersFC, goScene, setLayout, stepScene, Palette, Library, Ink, Notes, Presenter, PresenterWin, importLibrary, parseGeo, fileYear, densify, GeoFiles, Thumbs, Overview, FileDB, Facts, Theme, ESRI_IMG, moveScene, duplicateScene, deleteScene, deleteTopic, setSceneFly, Handout };
})();
