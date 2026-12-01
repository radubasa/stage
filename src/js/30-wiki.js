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
