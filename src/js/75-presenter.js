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
    $('#notesT').textContent = sc ? `${tx('Notes')} · ${App.sceneIdx + 1}. ${sc.name}` : tx('Speaker notes');
    $('#notesS').textContent = sc ? `${t.name} · ${tx('saved with the scene')}` : tx('No scene open');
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
      else if (m.type === 'notes') this.setNotes(m.sid, m.text);
      else if (m.type === 'dur') this.setDur(m.tid, m.min);
    };
    addEventListener('pagehide', () => this.ch?.postMessage({ type: 'bye' }));
  },
  /* a clicker key flips PDF pages first, exactly like it does on the stage; buttons always change scene */
  step(d, viaKey) {
    const f = App.panes[App.focus], v = f?.visible ? f.view : null;
    if (viaKey && v?.type === 'file' && v.key({ key: d > 0 ? 'PageDown' : 'PageUp' })) return;
    stepScene(d);
  },
  /* notes typed in the presenter window, written into the scene they belong to (by id, so a scene change mid-typing is safe) */
  setNotes(sid, text) {
    const sc = App.topics.flatMap(t => t.scenes).find(s => s.id === sid); if (!sc) return;
    const v = String(text ?? '').replace(/\s+$/, '');
    if ((sc.notes || '') === v) return;
    if (v) sc.notes = v; else delete sc.notes;
    if (Notes.isOpen() && Notes.sid === sid && document.activeElement !== $('#notesIn')) $('#notesIn').value = v;
    Topics.save(); this.push();
  },
  /* target talk length of a topic, in minutes (0 = none) */
  setDur(tid, min) {
    const t = App.topics.find(x => x.id === tid); if (!t) return;
    const v = clamp(Math.round(+min || 0), 0, 600);
    if (v) t.dur = v; else delete t.dur;
    Topics.save(); this.push();
  },
  state() {
    const t = Topics.cur(), S = t?.scenes || [], i = App.sceneIdx, sc = S[i], nx = sc ? S[i + 1] : S[0];
    return { type: 'state', topic: t ? t.name : null, tid: t?.id || null, dur: t?.dur || 0, idx: sc ? i : -1, count: S.length, sid: sc?.id || null, layout: sc?.layout || null, name: sc ? sc.name : null, notes: sc?.notes || '', next: nx?.name ?? null, nextId: nx?.id || null, nextLayout: nx?.layout || null, prev: sc ? S[i - 1]?.name ?? null : null };
  },
  push() { try { this.ch?.postMessage(this.state()); } catch (e) { } },
  /* a scene thumbnail was (re)drawn: the presenter window reloads it from FileDB */
  thumb(id) { try { this.ch?.postMessage({ type: 'thumb', id }); } catch (e) { } },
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
  st: null, run: true, acc: 0, t0: 0, z: 1, alive: false, esid: null, typed: 0,
  boot() {
    I18n.init(); document.title = tx('Stage · Presenter'); document.body.classList.add('pv');
    this.z = clamp(+store.get('pvz', 1) || 1, .6, 2);
    const ib = (id, ic, t) => `<button class="ib" id="${id}" title="${t}" aria-label="${t}">${icon(ic)}</button>`;
    document.body.append(el(`<div id="pv">
      <header class="pv-top"><div class="pv-where"><span id="pvDot" class="pv-dot" title="Connection to the stage"></span><span id="pvTopic" translate="no">${tx('Waiting for Stage…')}</span><b id="pvCount"></b></div>
        <div class="pv-tools">${ib('pvEdit', 'edit', 'Edit the notes (E)')}${ib('pvSmaller', 'minus', 'Smaller notes (−)')}${ib('pvBigger', 'plus', 'Bigger notes (+)')}<span class="sep"></span>
          <span id="pvTime" class="pv-time" title="Elapsed time">0:00</span><button id="pvGoal" class="pv-goal" title="Target duration of this topic" aria-label="Target duration"></button><input id="pvGoalIn" class="pv-goal-in" type="number" min="0" max="600" step="1" inputmode="numeric" title="Target in minutes (0 = none). Enter to keep, Esc to cancel" aria-label="Target in minutes" hidden>
          ${ib('pvPause', 'pause', 'Pause the timer (T)')}${ib('pvReset', 'reset', 'Reset the timer')}</div></header>
      <main class="pv-main glass"><div class="pv-text"><h1 id="pvName" translate="no"></h1><div id="pvNotes" class="pv-notes" translate="no"></div><textarea id="pvEditIn" class="pv-notes pv-edit" spellcheck="true" aria-label="Notes for this scene" hidden></textarea></div>
        <div id="pvNow" class="th pv-now" title="This scene"></div></main>
      <footer class="pv-foot"><button class="btn pv-big" id="pvPrev" title="Previous scene (←)">${icon('prev')}<span>Previous</span></button>
        <div class="pv-next glass"><div id="pvNextTh" class="th" aria-hidden="true"></div><div class="pv-nt"><small>Next</small><b id="pvNextName"></b></div></div>
        <button class="btn blue pv-big" id="pvNext" title="Next scene (→)"><span>Next</span>${icon('next')}</button></footer></div>`));
    this.ch = new BroadcastChannel(PV_CHANNEL);
    this.ch.onmessage = e => {
      const m = e.data || {};
      if (m.type === 'state') { this.alive = true; this.render(m); }
      else if (m.type === 'bye') { this.alive = false; this.render(null); }
      else if (m.type === 'thumb') { FileDB.forget(Thumbs.key(m.id)); Thumbs.forget(m.id); this.thumbs(true); }
    };
    const send = (type, key) => { this.ch.postMessage({ type, key }); if (!this.alive) toast('The stage is not open. Open Stage in another window'); };
    $('#pvNext').onclick = () => send('next'); $('#pvPrev').onclick = () => send('prev');
    $('#pvPause').onclick = () => this.pause(); $('#pvReset').onclick = () => this.reset();
    $('#pvBigger').onclick = () => this.zoom(.1); $('#pvSmaller').onclick = () => this.zoom(-.1);
    $('#pvEdit').onclick = () => this.edit(!this.esid);
    const ta = $('#pvEditIn');
    ta.addEventListener('input', () => { clearTimeout(this.typed); this.typed = setTimeout(() => this.sendNotes(), 350); });
    ta.addEventListener('blur', () => this.sendNotes());
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); this.edit(false); } });
    $('#pvGoal').onclick = () => this.goal(true);
    const gi = $('#pvGoalIn');
    gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.goal(false, true); } else if (e.key === 'Escape') { e.preventDefault(); this.goal(false); } });
    gi.addEventListener('blur', () => this.goal(false, true));
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('textarea,input')) return;
      const k = e.key;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); send('next', true); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); send('prev', true); }
      else if (k.toLowerCase() === 't') this.pause();
      else if (k.toLowerCase() === 'e') { e.preventDefault(); this.edit(true); }
      else if (k === '+' || k === '=') this.zoom(.1);
      else if (k === '-') this.zoom(-.1);
    });
    this.t0 = performance.now(); setInterval(() => this.tick(), 250); this.tick();
    this.zoom(0); this.render(null);
    this.ch.postMessage({ type: 'hello' });
  },
  /* notes editing: the textarea belongs to one scene (esid); the main window saves by that id */
  edit(on) {
    const ta = $('#pvEditIn'), n = $('#pvNotes');
    if (on) {
      if (!this.st?.sid) return toast('Notes belong to a scene. Open a scene on the stage first');
      if (this.esid !== this.st.sid) { this.sendNotes(); this.esid = this.st.sid; ta.value = this.st.notes; }
      ta.hidden = false; n.hidden = true; ta.focus();
    } else {
      this.sendNotes(); this.esid = null; ta.hidden = true; n.hidden = false; ta.blur();
    }
    const b = $('#pvEdit'); b.classList.toggle('on', !!this.esid); b.innerHTML = icon(this.esid ? 'check' : 'edit');
    b.title = this.esid ? 'Done editing (Esc)' : 'Edit the notes (E)'; b.setAttribute('aria-label', b.title);
  },
  sendNotes() {
    clearTimeout(this.typed); if (!this.esid) return;
    const v = $('#pvEditIn').value;
    this.ch.postMessage({ type: 'notes', sid: this.esid, text: v });
    if (this.st?.sid === this.esid) this.st.notes = v.replace(/\s+$/, '');
  },
  /* target duration of the topic, typed in minutes; stored on the topic by the main window */
  goal(on, keep) {
    const b = $('#pvGoal'), gi = $('#pvGoalIn');
    if (on) {
      if (!this.st?.tid) return toast('Open a topic on the stage to give it a target time');
      gi.value = this.st.dur || ''; gi.hidden = false; b.hidden = true; gi.focus(); gi.select(); return;
    }
    if (gi.hidden) return;
    gi.hidden = true; b.hidden = false;
    if (keep && this.st?.tid) { const v = clamp(Math.round(+gi.value || 0), 0, 600); if (v !== (this.st.dur || 0)) { this.st.dur = v; this.ch.postMessage({ type: 'dur', tid: this.st.tid, min: v }); } }
    this.tick();
  },
  /* thumbnails of the current and next scene, from the same FileDB the stage writes */
  thumbs(force) {
    const s = this.st, set = async (n, id, layout) => {
      const k = (id || '') + '|' + (layout || '');
      if (!force && n.dataset.k === k) return;
      n.dataset.k = k; n.innerHTML = id ? sceneGlyph({ layout }) : ''; n.style.backgroundImage = ''; n.classList.remove('has');
      const u = id ? await Thumbs.url(id) : null;
      if (u && n.dataset.k === k) Thumbs.show(n, u);
    };
    set($('#pvNow'), s?.sid, s?.layout); set($('#pvNextTh'), s?.nextId, s?.nextLayout);
    $('#pvNow').hidden = !s?.sid; $('#pvNextTh').hidden = !s?.nextId;
  },
  elapsed() { return this.acc + (this.run ? performance.now() - this.t0 : 0); },
  tick() {
    const s = Math.floor(this.elapsed() / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0');
    $('#pvTime').textContent = h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
    const d = (this.st?.dur || 0) * 60, b = $('#pvGoal'), t = $('#pvTime');
    t.classList.toggle('over', !!d && s >= d); t.classList.toggle('warn', !!d && s < d && s >= d * .9);
    b.textContent = d ? `/ ${this.st.dur} min` : 'Target'; b.classList.toggle('set', !!d);
    b.hidden = !this.st?.tid || !$('#pvGoalIn').hidden;
    t.title = d ? (s >= d ? 'Over the target time' : tx('Elapsed time · {0} min left of {1}', Math.ceil((d - s) / 60), this.st.dur)) : 'Elapsed time';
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
    this.thumbs(); this.tick();
    if (this.esid && s?.sid !== this.esid) { const keep = !!s?.sid; this.edit(false); if (keep) this.edit(true); }
    $('#pvEdit').disabled = !s?.sid;
    const name = $('#pvName'), notes = $('#pvNotes');
    if (!s) { $('#pvTopic').textContent = tx('Waiting for Stage…'); $('#pvCount').textContent = ''; name.textContent = tx('Open Stage in another window'); notes.textContent = tx('This window follows the stage: it shows the scene, your notes and what comes next.'); notes.classList.add('is-blank'); $('#pvNextName').textContent = tx('—'); $('#pvPrev').disabled = $('#pvNext').disabled = true; return; }
    $('#pvTopic').textContent = s.topic || tx('Free stage');
    $('#pvCount').textContent = s.idx >= 0 ? tx('Scene {0} of {1}', s.idx + 1, s.count) : s.topic ? txn(s.count, '1 scene', '{0} scenes') : '';
    name.textContent = s.name || tx(s.topic ? 'Not on a scene' : 'No topic open');
    notes.textContent = s.notes || tx(s.idx >= 0 ? 'No notes for this scene. Press E to write them here, or ⇧N on the stage.' : 'Open a topic in the Library (B) on the stage.');
    notes.classList.toggle('is-blank', !s.notes);
    $('#pvNextName').textContent = s.next || (s.idx >= 0 ? tx('End of the topic') : '—');
    $('#pvPrev').disabled = !s.prev; $('#pvNext').disabled = !s.next;
    if ((s.idx !== prevIdx || s.name !== prevName) && !reduceMotion()) {
      const m = $('.pv-main'); m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
      notes.scrollTop = 0;
    } else if (s.idx !== prevIdx) notes.scrollTop = 0;
  }
};
