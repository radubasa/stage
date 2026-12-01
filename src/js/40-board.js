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
      if (a === 'pic') { const i = $('#fileIn'); i.value = ''; i.accept = 'image/*'; i.onchange = async () => { i.accept = '.pdf,image/*,video/*,audio/*,.json'; for (const f of i.files) await this.addImage(f); }; i.click(); }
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
