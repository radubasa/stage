/* ---------- topics & scenes ---------- */
const Topics = {
  cur() { return App.topics.find(t => t.id === App.topicId) || null; },
  save() { if (!store.set('topics', App.topics)) toast('Could not save: this browser blocks storage here'); },
  create(name = 'New topic') { const t = { id: 't' + uid(), name, scenes: [] }; App.topics.unshift(t); this.save(); return t; },
  open(id, i = 0) { App.topicId = id; const t = this.cur(); App.sceneIdx = -1; if (t?.scenes.length) goScene(i); else { Dock.sync(); Library.render(); saveLive(); } }
};
function autoName() { const t = visiblePanes().map(p => p.view?.title?.()).filter(x => x && x !== 'Choose…'); return t[0] || 'Scene'; }
function captureScene(update = false) {
  let t = Topics.cur(); if (!t) { t = Topics.create('New topic'); App.topicId = t.id; App.sceneIdx = -1; }
  const old = t.scenes[App.sceneIdx];
  const sc = { id: update && old ? old.id : 's' + uid(), name: update && old ? old.name : autoName(), layout: App.zoomed >= 0 ? 'one' : App.layout, ratios: clone(App.ratios), panes: App.zoomed >= 0 ? [App.panes[App.zoomed].get(), ...App.panes.filter((p, i) => i !== App.zoomed).map(p => p.get())] : App.panes.map(p => p.get()) };
  if (update && old) t.scenes[App.sceneIdx] = sc; else { t.scenes.splice(App.sceneIdx + 1, 0, sc); App.sceneIdx++; }
  Topics.save(); Dock.sync(); Library.render(); saveLive();
  toast(update && old ? `Updated scene ${App.sceneIdx + 1}` : `Saved as scene ${App.sceneIdx + 1} of “${t.name}”`);
}
function goScene(i, animate = true) {
  const t = Topics.cur(); if (!t || !t.scenes.length) return;
  i = clamp(i, 0, t.scenes.length - 1); const sc = t.scenes[i]; App.sceneIdx = i;
  Ink.clear(); Menu.close(); App.zoomed = -1; App.layout = LAYOUTS[sc.layout] ? sc.layout : 'one'; Object.assign(App.ratios, sc.ratios || {});
  relayout();
  (sc.panes || []).slice(0, 3).forEach((ps, k) => App.panes[k].set(ps, { animate }));
  App.panes.forEach(p => p.refresh()); Dock.sync(); Library.render(); saveLive();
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
  list = list.filter(t => t && Array.isArray(t.scenes)).map(t => ({ id: 't' + uid(), name: String(t.name || 'Imported topic'), scenes: t.scenes.map(s => ({ ...s, id: 's' + uid() })) }));
  App.topics.unshift(...list); Topics.save(); Library.render(); toast(`Imported ${list.length} topic${list.length > 1 ? 's' : ''}`);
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
App.showPlace = async p => { const h = targetPane('map'); if (h.view?.type !== 'map') { h.set(defaultState('map')); } h.changed(); await h.view.goTo(p); };
App.openWiki = (title, lang) => { const h = targetPane('wiki'); if (h.view?.type === 'wiki') { if (lang) h.view.st.lang = lang; h.view.load(title); } else h.set({ type: 'wiki', lang: lang || App.lang, title }); h.changed(); };
App.openFile = rec => { const h = targetPane('file'); h.set({ type: 'file', id: rec.id, page: 1 }); h.changed(); };
App.newPane = kind => { const h = targetPane(kind === 'pitch' ? 'board' : kind); h.set(defaultState(kind)); h.changed(); };
function mapView() { const f = App.panes[App.focus]; if (f.visible && f.view?.type === 'map') return f.view; return visiblePanes().find(p => p.view?.type === 'map')?.view; }

/* ---------- dock ---------- */
const Dock = {
  init() {
    const d = $('#dock'), ic = { library: 'library', prev: 'prev', next: 'next', capture: 'plus', pen: 'pen', laser: 'laser', search: 'search', fullscreen: 'full', help: 'help' };
    $$('[data-act]', d).forEach(b => { if (ic[b.dataset.act] && b.classList.contains('ib')) b.innerHTML = icon(ic[b.dataset.act]); });
    $('#lays').innerHTML = LAYOUT_KEYS.map((k, i) => `<button class="ib lay" data-lay="${k}" title="${LAYOUTS[k].name} (${i + 1})" aria-label="${LAYOUTS[k].name} layout"><svg viewBox="0 0 24 24">${LAYOUT_GLYPH[k]}</svg></button>`).join('');
    d.addEventListener('click', e => {
      const l = e.target.closest('[data-lay]'); if (l) return setLayout(l.dataset.lay);
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'library') Library.toggle(); if (a === 'prev') stepScene(-1); if (a === 'next') stepScene(1);
      if (a === 'capture') { const t = Topics.cur(); if (t && t.scenes[App.sceneIdx]) Menu.open(e.target.closest('button'), [{ id: 'new', text: 'Save as a new scene', icon: 'plus', k: 'S' }, { id: 'upd', text: `Update scene ${App.sceneIdx + 1}`, icon: 'check', k: '⇧S' }], id => captureScene(id === 'upd'), { up: true }); else captureScene(false); }
      if (a === 'pen') Ink.set('pen'); if (a === 'laser') Ink.set('laser'); if (a === 'search') Palette.open('');
      if (a === 'fullscreen') toggleFullscreen(); if (a === 'help') Help.open();
      if (a === 'layouts') Menu.open(e.target.closest('button'), LAYOUT_KEYS.map((k, i) => ({ id: k, text: LAYOUTS[k].name, k: String(i + 1), on: k === App.layout })), id => setLayout(id), { up: true });
    });
  },
  sync() {
    const t = Topics.cur(), b = $('#sceneBtn'); if (!b) return;
    if (t) { const sc = t.scenes[App.sceneIdx]; $('b', b).textContent = sc ? sc.name : t.name; $('small', b).textContent = sc ? `${t.name} · ${App.sceneIdx + 1} of ${t.scenes.length}` : `${t.scenes.length} scene${t.scenes.length === 1 ? '' : 's'} · not on a scene`; }
    else { $('b', b).textContent = 'Free stage'; $('small', b).textContent = 'No topic open'; }
    $('[data-act=prev]').disabled = !t || App.sceneIdx <= 0; $('[data-act=next]').disabled = !t || App.sceneIdx >= (t?.scenes.length || 0) - 1;
    $$('#lays [data-lay]').forEach(x => x.classList.toggle('on', x.dataset.lay === App.layout && App.zoomed < 0));
    const lb = $('[data-act=layouts]'); if (lb) lb.innerHTML = `<svg viewBox="0 0 24 24" class="layg">${LAYOUT_GLYPH[App.layout]}</svg>`;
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
      if (has(t.name)) out.push({ g: 'Topics', icon: 'library', c: '#5e5ce6', t: t.name, d: `${t.scenes.length} scene${t.scenes.length === 1 ? '' : 's'}`, run: () => Topics.open(t.id) });
      if (s) t.scenes.forEach((sc, i) => { if (has(sc.name)) out.push({ g: 'Topics', icon: 'play', c: '#5e5ce6', t: sc.name, d: `${t.name} · scene ${i + 1}`, run: () => { App.topicId = t.id; goScene(i); } }); });
    });
    const acts = [
      ...LAYOUT_KEYS.map((k, i) => ({ t: `Layout: ${LAYOUTS[k].name}`, d: `Key ${i + 1}`, icon: 'layers', run: () => setLayout(k) })),
      ...['map', 'wiki', 'search', 'board', 'pitch', 'note', 'file', 'web'].map(k => ({ t: `New ${TYPE_META[k].name.toLowerCase()}`, d: 'Opens in a free or selected pane', icon: TYPE_META[k].icon, c: TYPE_META[k].c, run: () => App.newPane(k) })),
      { t: 'Satellite view', d: 'Map style', icon: 'sat', run: () => (mapView() || (App.newPane('map'), mapView()))?.setStyle('satellite') },
      { t: 'Atlas view', d: 'Map style', icon: 'globe', run: () => (mapView() || (App.newPane('map'), mapView()))?.setStyle('atlas') },
      { t: 'Clear drawings over the stage', d: 'Key C', icon: 'trash', run: () => Ink.clear() },
      { t: 'Save this view as a scene', d: 'Key S', icon: 'plus', run: () => captureScene(false) },
      { t: 'Add files to the library', d: 'PDF, images, video', icon: 'import', run: () => pickFiles(r => r[0] && App.openFile(r[0])) },
      { t: 'Keyboard shortcuts', d: 'Key ?', icon: 'help', run: () => Help.open() }
    ].filter(a => has(a.t));
    acts.slice(0, s ? 6 : 99).forEach(a => out.push({ g: 'Actions', c: a.c || '#48484a', ...a }));
    return out;
  },
  async query(q) {
    const tok = this.tok = uid(); const local = this.local(q); const s = q.trim();
    const url = /^(https?:\/\/|www\.)\S+$/i.test(s) || /^[\w-]+(\.[\w-]+)+\/\S*$/.test(s) ? [{ g: 'Link', icon: 'link', c: '#5ac8fa', t: 'Open this link', d: s, run: () => openUrl(s) }] : [];
    const pending = s.length >= 2 && NET.ok && !url.length;
    this.set([...url, ...(s.length >= 2 && !url.length ? [this.webItem(s)] : []), ...local], pending ? 'Searching places and Wikipedia…' : '');
    if (!pending) return;
    await sleep(240); if (tok !== this.tok) return;
    const [pl, wk] = await Promise.all([this.places(s), this.wiki(s)]); if (tok !== this.tok) return;
    const extra = [...pl, ...wk, this.webItem(s)];
    this.set([...extra, ...local], '');
  },
  webItem(s) { return { g: 'Web', icon: 'search', c: '#de5833', t: `Search the web for “${s}”`, d: DESKTOP ? 'DuckDuckGo, inside a pane · Shift+Enter' : 'Articles, pictures and DuckDuckGo · Shift+Enter', run: () => App.webSearch(s) }; },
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
      return r[1].map((t, i) => ({ g: 'Wikipedia', icon: 'wiki', c: '#636366', t, d: r[2][i] || 'Article', run: () => App.openWiki(t) }));
    } catch (e) { return []; }
  },
  set(items, note) { this.items = items; this.sel = 0; this.note = note; this.paint(); },
  paint() {
    let g = '', html = '';
    this.items.forEach((it, i) => { if (it.g !== g) { g = it.g; html += `<div class="pal-g">${esc(g)}</div>`; } html += `<button class="pal-r${i === this.sel ? ' sel' : ''}" data-i="${i}"><span class="t" style="--c:${it.c || '#48484a'}">${icon(it.icon || 'search')}</span><span style="min-width:0"><b>${esc(it.t)}</b>${it.d ? `<small>${esc(it.d)}</small>` : ''}</span></button>`; });
    if (this.note) html = `<div class="pal-empty">${esc(this.note)}</div>` + html;
    if (!html) html = `<div class="pal-empty">${NET.ok ? 'Nothing found' : 'Place search and Wikipedia need the internet; showing your topics and actions only.'}</div>`;
    $('#palRes').innerHTML = html; $('#palRes .sel')?.scrollIntoView({ block: 'nearest' });
  }
};

/* ---------- library drawer ---------- */
const Library = {
  isOpen() { return $('#lib').classList.contains('open'); },
  toggle(on = !this.isOpen()) { $('#lib').classList.toggle('open', on); Idle.hold(on); if (on) this.render(); this.confirm = null; },
  async render() {
    const L = $('#lib'); if (!this.isOpen() && L.innerHTML) return;
    const t = Topics.cur(), files = await FileDB.list(), sample = App.topics.some(x => x.sample);
    const row = (cls, n, name, sub, acts, data) => `<div class="row ${cls}" ${data}>${n != null ? `<span class="n">${n}</span>` : ''}<div class="nm"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div><div class="acts">${acts}</div></div>`;
    const act = (a, ic, title, extra = '') => `<button class="ib ${extra}" data-a="${a}" title="${title}" aria-label="${title}">${icon(ic)}</button>`;
    const del = key => this.confirm === key ? `<button class="btn danger" data-a="del" style="height:32px">Delete?</button>` : act('del', 'trash', 'Delete');
    L.innerHTML = `<div class="lib-h"><h2>Library</h2><button class="ib" data-a="close" aria-label="Close">${icon('close')}</button></div><div class="lib-b">
      <section class="lib-s"><h3>Topics <button class="ib" data-a="newTopic" title="New topic">${icon('plus')}</button></h3>
        ${App.topics.map(x => this.editing === x.id ? `<div class="row on" data-t="${x.id}"><input value="${esc(x.name)}" data-edit="topic"></div>` : row(x.id === App.topicId ? 'on' : '', null, x.name, `${x.scenes.length} scene${x.scenes.length === 1 ? '' : 's'}${x.sample ? ' · sample' : ''}`, act('ren', 'edit', 'Rename') + act('dup', 'dup', 'Duplicate') + del('t' + x.id), `data-t="${x.id}"`)).join('') || '<p class="lib-note">No topics yet. A topic is a list of scenes you step through.</p>'}
        ${sample ? '<p class="lib-note">The sample topics show what scenes can do. Edit or delete them freely.</p>' : ''}
      </section>
      ${t ? `<section class="lib-s"><h3>Scenes in “${esc(t.name)}”</h3>
        ${t.scenes.map((s, i) => this.editing === s.id ? `<div class="row on" data-s="${i}"><span class="n">${i + 1}</span><input value="${esc(s.name)}" data-edit="scene"></div>` : row(i === App.sceneIdx ? 'on' : '', i + 1, s.name, `${LAYOUTS[s.layout]?.name || ''} · ${(s.panes || []).slice(0, LAYOUTS[s.layout]?.n || 1).map(p => TYPE_META[p.type === 'board' && p.bg === 'pitch' ? 'pitch' : p.type]?.name).join(', ')}`, act('up', 'up', 'Move up') + act('down', 'down', 'Move down') + act('ren', 'edit', 'Rename') + del('s' + s.id), `data-s="${i}"`)).join('') || '<p class="lib-note">Arrange the stage, then save it as a scene.</p>'}
        <div class="btns"><button class="btn blue" data-a="capture">${icon('plus')}Save view as scene</button>${t.scenes[App.sceneIdx] ? `<button class="btn" data-a="update">Update scene ${App.sceneIdx + 1}</button>` : ''}</div>
      </section>` : ''}
      <section class="lib-s"><h3>Files <button class="ib" data-a="addFiles" title="Add files">${icon('plus')}</button></h3>
        ${files.map(f => row('', null, f.name, `${fileKind(f).toUpperCase()} · ${fmtSize(f.size)}`, del('f' + f.id), `data-f="${f.id}"`)).join('') || '<p class="lib-note">Drop PDFs, images or videos anywhere on the stage. They are kept in this browser.</p>'}
      </section>
      <section class="lib-s"><h3>Wikipedia language</h3><select data-a="lang" aria-label="Wikipedia language">${WIKI_LANGS.map(([k, n]) => `<option value="${k}"${k === App.lang ? ' selected' : ''}>${n}</option>`).join('')}</select></section>
      <section class="lib-s"><h3>App</h3>${DESKTOP ? '<p class="lib-note">You are using the Stage app for Windows. Web pages and DuckDuckGo open inside panes.</p>' : Install.ready ? `<div class="btns"><button class="btn blue" data-a="install">${icon('import')}Install Stage as an app</button></div><p class="lib-note">Adds Stage to your Start menu or home screen, in its own window.</p>` : Install.standalone() ? '<p class="lib-note">Stage is installed as an app on this device.</p>' : `<p class="lib-note">To install: in Edge or Chrome use the install icon in the address bar; on iPhone use Share → Add to Home Screen.</p>`}</section>
      <section class="lib-s"><h3>Backup and sharing</h3><div class="btns"><button class="btn" data-a="export">${icon('export')}Export topics</button><button class="btn" data-a="import">${icon('import')}Import</button></div><p class="lib-note">Topics are saved in this browser automatically. Export makes a .json file you can keep, edit or open on another computer; files are not inside it.</p></section>
    </div>`;
    const inp = $('input[data-edit]', L); if (inp) { inp.focus(); inp.select(); const fin = ok => { const v = inp.value.trim(); if (ok && v) { if (inp.dataset.edit === 'topic') App.topics.find(x => x.id === this.editing).name = v; else Topics.cur().scenes.find(s => s.id === this.editing).name = v; Topics.save(); Dock.sync(); } this.editing = null; this.render(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); }; inp.onblur = () => fin(true); }
  },
  init() {
    const L = $('#lib');
    L.addEventListener('change', e => { if (e.target.dataset.a === 'lang') { App.lang = e.target.value; store.set('lang', App.lang); toast('New Wikipedia panes and search use ' + e.target.selectedOptions[0].text); } });
    L.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'), a = b?.dataset.a, r = e.target.closest('.row');
      if (e.target.closest('input,select')) return;
      if (a === 'close') return this.toggle(false);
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
        if (tid) { App.topics = App.topics.filter(x => x.id !== tid); if (App.topicId === tid) { App.topicId = null; App.sceneIdx = -1; } Topics.save(); }
        else if (si != null) { Topics.cur().scenes.splice(si, 1); if (App.sceneIdx >= si) App.sceneIdx--; Topics.save(); }
        else { await FileDB.del(fid); }
        Dock.sync(); return this.render();
      }
      this.confirm = null;
      if (a === 'ren') { this.editing = tid || Topics.cur().scenes[si].id; return this.render(); }
      if (a === 'dup' && tid) { const src = App.topics.find(x => x.id === tid); const c = clone(src); c.id = 't' + uid(); c.name = src.name + ' copy'; delete c.sample; c.scenes.forEach(s => s.id = 's' + uid()); App.topics.splice(App.topics.indexOf(src) + 1, 0, c); Topics.save(); return this.render(); }
      if ((a === 'up' || a === 'down') && si != null) { const S = Topics.cur().scenes, j = si + (a === 'up' ? -1 : 1); if (j < 0 || j >= S.length) return; [S[si], S[j]] = [S[j], S[si]]; if (App.sceneIdx === si) App.sceneIdx = j; else if (App.sceneIdx === j) App.sceneIdx = si; Topics.save(); Dock.sync(); return this.render(); }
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
  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') { e.preventDefault(); Palette.isOpen() ? Palette.close() : Palette.open(''); return; }
  if (k === 'Escape') {
    if (Palette.isOpen()) return Palette.close(); if (Help.close()) return; if (Menu.el) return Menu.close();
    if (Library.isOpen()) return Library.toggle(false);
    if (App.panes[App.focus]?.view?.key?.(e)) return;
    if (Ink.mode) return Ink.set(Ink.mode); if (App.zoomed >= 0) return toggleZoom(App.zoomed); return;
  }
  if (isTyping(e) || Palette.isOpen() || $('#help').classList.contains('open')) return;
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
    if (files.length) { const recs = await addFiles(files); if (recs[0]) { p.set({ type: 'file', id: recs[0].id, page: 1 }); p.changed(); } return; }
    const u = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '').trim().split('\n')[0];
    if (/^https?:\/\//i.test(u)) openUrl(u, p);
  });
}
