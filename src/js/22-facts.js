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
