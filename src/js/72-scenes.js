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
