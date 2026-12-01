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
