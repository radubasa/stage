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
