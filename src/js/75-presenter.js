/* ---------- speaker notes: plain text on each scene (scene.notes, optional) ---------- */
const Notes = {
  sid: null,
  isOpen() { return $('#notes').classList.contains('open'); },
  scene() { return Topics.cur()?.scenes[App.sceneIdx] || null; },
  init() {
    const n = $('#notes'), ta = $('#notesIn');
    $('#notesX').innerHTML = icon('close'); $('#notesX').onclick = () => this.close();
    const save = debounce(() => this.save(), 350);
    ta.addEventListener('input', save);
    ta.addEventListener('blur', () => this.save());
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } });
    n.addEventListener('pointerdown', e => e.stopPropagation());
  },
  toggle(on = !this.isOpen()) { on ? this.open() : this.close(); },
  open() { if (this.isOpen()) return $('#notesIn').focus(); Menu.close(); $('#notes').classList.add('open'); Idle.hold(true); this.sid = null; this.sync(); if (this.scene()) setTimeout(() => $('#notesIn').focus(), 30); Dock.sync(); },
  close() { if (!this.isOpen()) return false; this.save(); $('#notes').classList.remove('open'); $('#notesIn').blur(); Idle.hold(false); Dock.sync(); return true; },
  /* write the textarea into the scene it was opened for */
  save() {
    const t = Topics.cur(), sc = t?.scenes.find(s => s.id === this.sid); if (!sc) return;
    const v = $('#notesIn').value.replace(/\s+$/, '');
    if ((sc.notes || '') === v) return;
    if (v) sc.notes = v; else delete sc.notes;
    Topics.save(); Presenter.push();
  },
  /* follow the current scene; never overwrite what is being typed into the same scene */
  sync() {
    if (!this.isOpen()) return;
    const sc = this.scene(), ta = $('#notesIn'), t = Topics.cur();
    if (sc?.id === this.sid) return;
    if (this.sid) this.save();
    this.sid = sc?.id || null;
    ta.value = sc?.notes || ''; ta.disabled = !sc;
    ta.placeholder = sc ? 'What to say on this scene. Shown large in the presenter view.' : 'Notes belong to a scene. Save this view as a scene (S) first.';
    $('#notesT').textContent = sc ? `Notes · ${App.sceneIdx + 1}. ${sc.name}` : 'Speaker notes';
    $('#notesS').textContent = sc ? `${t.name} · saved with the scene` : 'No scene open';
  }
};

/* ---------- presenter view: a second window that follows the stage ---------- */
const PV_CHANNEL = 'stage-presenter';
const Presenter = {
  ch: null, win: null,
  init() {
    if (!('BroadcastChannel' in window)) return;
    this.ch = new BroadcastChannel(PV_CHANNEL);
    this.ch.onmessage = e => {
      const m = e.data || {};
      if (m.type === 'hello') this.push();
      else if (m.type === 'next' || m.type === 'prev') this.step(m.type === 'next' ? 1 : -1, !!m.key);
    };
    addEventListener('pagehide', () => this.ch?.postMessage({ type: 'bye' }));
  },
  /* a clicker key flips PDF pages first, exactly like it does on the stage; buttons always change scene */
  step(d, viaKey) {
    const f = App.panes[App.focus], v = f?.visible ? f.view : null;
    if (viaKey && v?.type === 'file' && v.key({ key: d > 0 ? 'PageDown' : 'PageUp' })) return;
    stepScene(d);
  },
  state() {
    const t = Topics.cur(), S = t?.scenes || [], i = App.sceneIdx, sc = S[i];
    return { type: 'state', topic: t ? t.name : null, idx: sc ? i : -1, count: S.length, name: sc ? sc.name : null, notes: sc?.notes || '', next: sc ? S[i + 1]?.name ?? null : S[0]?.name ?? null, prev: sc ? S[i - 1]?.name ?? null : null };
  },
  push() { try { this.ch?.postMessage(this.state()); } catch (e) { } },
  open() {
    if (!this.ch) return toast('The presenter view needs a newer browser');
    if (DESKTOP?.openPresenter) { DESKTOP.openPresenter(); return; }
    if (this.win && !this.win.closed) { this.win.focus(); return; }
    const w = Math.min(1200, screen.availWidth), h = Math.min(780, screen.availHeight);
    this.win = window.open(location.pathname + location.search + '#presenter', 'stage-presenter', `popup=yes,width=${w},height=${h}`);
    if (!this.win) return toast('Allow pop-ups for this site to open the presenter view', 3200);
    toast('Presenter view opened. Drag it to your laptop screen', 3000);
  }
};

/* the presenter window itself (index.html#presenter): no panes, no maps, just the speaker's script */
const IS_PRESENTER = location.hash === '#presenter';
const PresenterWin = {
  st: null, run: true, acc: 0, t0: 0, z: 1, alive: false,
  boot() {
    document.title = 'Stage · Presenter'; document.body.classList.add('pv');
    this.z = clamp(+store.get('pvz', 1) || 1, .6, 2);
    const ib = (id, ic, t) => `<button class="ib" id="${id}" title="${t}" aria-label="${t}">${icon(ic)}</button>`;
    document.body.append(el(`<div id="pv">
      <header class="pv-top"><div class="pv-where"><span id="pvDot" class="pv-dot" title="Connection to the stage"></span><span id="pvTopic">Waiting for Stage…</span><b id="pvCount"></b></div>
        <div class="pv-tools">${ib('pvSmaller', 'minus', 'Smaller notes (−)')}${ib('pvBigger', 'plus', 'Bigger notes (+)')}<span class="sep"></span>
          <span id="pvTime" class="pv-time" title="Elapsed time">0:00</span>${ib('pvPause', 'pause', 'Pause the timer (T)')}${ib('pvReset', 'reset', 'Reset the timer')}</div></header>
      <main class="pv-main glass"><h1 id="pvName"></h1><div id="pvNotes" class="pv-notes"></div></main>
      <footer class="pv-foot"><button class="btn pv-big" id="pvPrev" title="Previous scene (←)">${icon('prev')}<span>Previous</span></button>
        <div class="pv-next glass"><small>Next</small><b id="pvNextName"></b></div>
        <button class="btn blue pv-big" id="pvNext" title="Next scene (→)"><span>Next</span>${icon('next')}</button></footer></div>`));
    this.ch = new BroadcastChannel(PV_CHANNEL);
    this.ch.onmessage = e => { const m = e.data || {}; if (m.type === 'state') { this.alive = true; this.render(m); } if (m.type === 'bye') { this.alive = false; this.render(null); } };
    const send = (type, key) => { this.ch.postMessage({ type, key }); if (!this.alive) toast('The stage is not open. Open Stage in another window'); };
    $('#pvNext').onclick = () => send('next'); $('#pvPrev').onclick = () => send('prev');
    $('#pvPause').onclick = () => this.pause(); $('#pvReset').onclick = () => this.reset();
    $('#pvBigger').onclick = () => this.zoom(.1); $('#pvSmaller').onclick = () => this.zoom(-.1);
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); send('next', true); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); send('prev', true); }
      else if (k.toLowerCase() === 't') this.pause();
      else if (k === '+' || k === '=') this.zoom(.1);
      else if (k === '-') this.zoom(-.1);
    });
    this.t0 = performance.now(); setInterval(() => this.tick(), 250); this.tick();
    this.zoom(0); this.render(null);
    this.ch.postMessage({ type: 'hello' });
  },
  elapsed() { return this.acc + (this.run ? performance.now() - this.t0 : 0); },
  tick() {
    const s = Math.floor(this.elapsed() / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0');
    $('#pvTime').textContent = h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
  },
  pause() {
    if (this.run) { this.acc += performance.now() - this.t0; this.run = false; } else { this.t0 = performance.now(); this.run = true; }
    const b = $('#pvPause'); b.innerHTML = icon(this.run ? 'pause' : 'play'); b.title = this.run ? 'Pause the timer (T)' : 'Start the timer (T)'; b.setAttribute('aria-label', b.title);
    $('#pvTime').classList.toggle('paused', !this.run); this.tick();
  },
  reset() { this.acc = 0; this.t0 = performance.now(); this.tick(); },
  zoom(d) { this.z = clamp(Math.round((this.z + d) * 10) / 10, .6, 2); $('#pv').style.setProperty('--pvz', this.z); if (d) store.set('pvz', this.z); },
  render(s) {
    const prevName = this.st?.name, prevIdx = this.st?.idx; this.st = s;
    $('#pvDot').classList.toggle('on', !!s);
    const name = $('#pvName'), notes = $('#pvNotes');
    if (!s) { $('#pvTopic').textContent = 'Waiting for Stage…'; $('#pvCount').textContent = ''; name.textContent = 'Open Stage in another window'; notes.textContent = 'This window follows the stage: it shows the scene, your notes and what comes next.'; notes.classList.add('is-blank'); $('#pvNextName').textContent = '—'; $('#pvPrev').disabled = $('#pvNext').disabled = true; return; }
    $('#pvTopic').textContent = s.topic || 'Free stage';
    $('#pvCount').textContent = s.idx >= 0 ? `Scene ${s.idx + 1} of ${s.count}` : s.topic ? `${s.count} scene${s.count === 1 ? '' : 's'}` : '';
    name.textContent = s.name || (s.topic ? 'Not on a scene' : 'No topic open');
    notes.textContent = s.notes || (s.idx >= 0 ? 'No notes for this scene. Add them on the stage with the Notes button (⇧N).' : 'Open a topic in the Library (B) on the stage.');
    notes.classList.toggle('is-blank', !s.notes);
    $('#pvNextName').textContent = s.next || (s.idx >= 0 ? 'End of the topic' : '—');
    $('#pvPrev').disabled = !s.prev; $('#pvNext').disabled = !s.next;
    if ((s.idx !== prevIdx || s.name !== prevName) && !reduceMotion()) {
      const m = $('.pv-main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
      notes.scrollTop = 0;
    } else if (s.idx !== prevIdx) notes.scrollTop = 0;
  }
};
