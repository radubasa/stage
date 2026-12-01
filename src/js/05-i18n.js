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
