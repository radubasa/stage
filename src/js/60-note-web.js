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
