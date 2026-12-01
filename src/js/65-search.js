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
