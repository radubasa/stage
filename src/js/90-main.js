/* ---------- start ---------- */
const SITE = 'https://radubasa.github.io/stage/';
function boot() {
  const stage = $('#stage');
  App.panes = [0, 1, 2].map(i => { const p = new PaneHost(i); stage.append(p.el); return p; });
  App.lang = store.get('lang', 'en'); Theme.init(); I18n.init();
  App.topics = store.get('topics', null);
  const first = !App.topics; if (first) { App.topics = sampleTopics(); Topics.save(); }
  if (!IS_MAC) { $$('#help kbd, .empty kbd').forEach(k => k.textContent = k.textContent.replace('⌘', 'Ctrl+')); $$('[title]').forEach(n => n.title = n.title.replace(/⌘/g, 'Ctrl+')); }
  Dock.init(); Palette.init(); Library.init(); Ink.init(); Notes.init(); Presenter.init(); Overview.init(); initDrop();
  $('#helpOk').onclick = () => Help.close();
  $('#help').addEventListener('pointerdown', e => { if (e.target.id === 'help') Help.close(); });
  $('#bannerX').innerHTML = icon('close'); $('#bannerX').onclick = () => { $('#banner').classList.remove('show'); document.body.classList.remove('has-banner'); };
  const live = store.get('live', null);
  if (live && Array.isArray(live.panes)) {
    App.layout = LAYOUTS[live.layout] ? live.layout : 'focus'; Object.assign(App.ratios, live.ratios || {});
    App.topicId = App.topics.some(t => t.id === live.topicId) ? live.topicId : null; App.sceneIdx = App.topicId ? live.sceneIdx ?? -1 : -1;
    relayout(); App.panes.forEach((p, i) => p.set(live.panes[i] || { type: 'empty' })); setFocus(live.focus || 0);
  } else if (App.topics[0]?.scenes.length) { App.topicId = App.topics[0].id; relayout(); goScene(0, false); }
  else { relayout(); App.panes[0].set(defaultState('map')); App.panes[1].set(defaultState('note')); }
  App.panes.forEach(p => p.refresh()); Dock.sync();
  addEventListener('resize', debounce(relayout, 60));
  addEventListener('keydown', onKey);
  ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, e => { Idle.over = !!e.target?.closest?.('.chrome,.menu,.sugg'); Idle.poke(); }, { passive: true }));
  Idle.poke();
  const touch = matchMedia('(pointer: coarse)').matches;
  if (first) setTimeout(() => toast(touch ? 'Welcome. Tap › in the bar below to step through the sample topic' : tx('Welcome. Press → to step through the sample, ⌘K to search, ? for shortcuts'), 5200), 900);
  DESKTOP?.onOpenUrl?.(u => openUrl(u));
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !DESKTOP && !/claudeusercontent|claude\.ai/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
  checkNet();
  setTimeout(() => Thumbs.sweep(), 5000);
}
async function checkNet() {
  const libs = !!window.maplibregl;
  try { await getJSON('https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', 6000); NET.ok = true; }
  catch (e) { NET.ok = false; }
  if (!NET.ok || !libs) {
    const preview = libs && navigator.onLine && !DESKTOP && location.protocol === 'https:' && !/github\.io$/.test(location.hostname);
    $('#bannerTxt').innerHTML = preview ? `${tx('This preview can’t reach the internet. Open the full app at')} <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a>` : libs ? 'Can’t reach the internet right now: satellite, street maps, search and Wikipedia are off until it’s back.' : 'No internet connection: maps, search and Wikipedia need one.';
    $('#banner').classList.add('show'); document.body.classList.add('has-banner');
    App.panes.forEach(p => { p.view?.syncToolbar?.(); if (p.view?.type === 'map' && /atlas|night/.test(p.view.st.style)) p.view.swapStyle(); });
  }
}
if (IS_PRESENTER) PresenterWin.boot(); else boot();
