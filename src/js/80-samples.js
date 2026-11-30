/* ---------- sample topics: geography, geopolitics, history (edit or delete freely) ---------- */
function sampleTopics() {
  const M = o => Object.assign(defaultState('map'), o);
  const W = (title, extra) => Object.assign({ type: 'wiki', lang: 'en', title, scroll: 0, z: 1 }, extra);
  const N = text => ({ type: 'note', text });
  const S = (name, layout, panes, ratios) => ({ id: 's' + uid(), name, layout, ratios: ratios || { focus: .64, two: .5 }, panes });
  const T = (name, scenes) => ({ id: 't' + uid(), sample: true, name, scenes });
  const pin = (ll, label, c = '#ff453a', o) => ({ ll, label, c, ...o });

  /* Red Sea */
  const suez = [[122.2, 30.9], [121.5, 25.8], [118.8, 23.2], [114.5, 19.5], [109.5, 10.5], [104.8, 2.0], [104.4, 1.3], [103.8, 1.18], [101.5, 2.7], [98.0, 5.8], [94.5, 6.0], [80.6, 5.4], [65.0, 12.0], [54.5, 13.0], [45.0, 12.0], [43.6, 12.42], [43.37, 12.58], [42.4, 13.5], [40.5, 16.5], [38.5, 20.5], [36.2, 24.5], [33.9, 27.6], [33.2, 28.3], [32.6, 29.6], [32.565, 29.94], [32.5, 30.1], [32.42, 30.25], [32.37, 30.38], [32.33, 30.52], [32.29, 30.58], [32.31, 30.75], [32.32, 31.0], [32.32, 31.4], [28.0, 33.2], [21.0, 34.6], [14.6, 36.3], [11.2, 37.4], [6.0, 37.6], [0.0, 37.0], [-5.0, 35.95], [-6.3, 36.0], [-9.3, 36.8], [-9.9, 39.5], [-9.8, 43.2], [-5.6, 48.6], [-2.0, 49.9], [1.4, 50.9], [3.5, 51.8], [4.0, 51.98]];
  const cape = [[80.6, 5.4], [72.0, -8.0], [62.0, -28.0], [46.0, -33.5], [30.0, -36.0], [20.0, -37.0], [16.5, -34.0], [5.0, -15.0], [-12.0, 3.0], [-20.5, 15.0], [-16.0, 24.0], [-19.0, 27.0], [-15.0, 31.5], [-10.5, 36.8], [-9.9, 39.5]];
  const seaRoutes = [{ pts: suez, c: '#0a84ff', dash: false }, { pts: cape, c: '#ffd60a', dash: true }];
  const drawOn = (rs, which = [0, 1]) => rs.map((r, i) => which.includes(i) ? { ...r, anim: true } : r);
  const seaPins = [pin([121.47, 31.23], 'Shanghai', undefined, { kind: 'port' }), pin([103.82, 1.35], 'Singapore', undefined, { kind: 'port' }), pin([43.38, 12.58], 'Bab-el-Mandeb', '#ffd60a', { kind: 'chokepoint', size: 'large' }), pin([32.35, 30.6], 'Suez Canal', '#0a84ff', { kind: 'chokepoint', size: 'large' }), pin([18.47, -34.36], 'Cape of Good Hope', '#ffd60a', { kind: 'star' }), pin([4.48, 51.92], 'Rotterdam', undefined, { kind: 'port' })];

  /* Black Sea */
  const bsPaint = { '642': '#0a84ff', '100': '#0a84ff', '792': '#0a84ff', '804': '#ffd60a', '643': '#ff453a', '268': '#30d158' };
  const straits = [[29.15, 41.3], [29.08, 41.18], [29.03, 41.08], [28.99, 41.0], [28.7, 40.85], [27.8, 40.7], [26.85, 40.48], [26.6, 40.33], [26.38, 40.15], [26.18, 40.03], [25.8, 39.9]];

  /* EU */
  const EU = ['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '470', '528', '616', '620', '642', '703', '705', '724', '752'];
  const euPaint = Object.fromEntries(EU.map(c => [c, '#0a84ff']));

  /* Silk Road */
  const silk = [[108.94, 34.34], [103.83, 36.06], [94.66, 40.14], [87.6, 42.9], [75.99, 39.47], [71.3, 40.0], [66.97, 39.65], [64.42, 39.77], [62.19, 37.66], [51.4, 35.7], [44.37, 33.31], [36.16, 36.2], [28.98, 41.01]];
  const silkPins = [pin([108.94, 34.34], "Chang'an (Xi'an)", '#ffd60a'), pin([94.66, 40.14], 'Dunhuang', '#ffd60a'), pin([75.99, 39.47], 'Kashgar', '#ffd60a'), pin([66.97, 39.65], 'Samarkand', '#ffd60a'), pin([44.37, 33.31], 'Baghdad', '#ffd60a'), pin([28.98, 41.01], 'Constantinople', '#ffd60a')];
  const tl = (i, year, text, up) => { const x = 130 + i * 134 - 50; return [{ t: 'text', c: '#0a84ff', w: 46, s: year, p: [[x, up ? 470 : 650]] }, { t: 'text', c: '#1c1c1e', w: 28, s: text, p: [[x, up ? 360 : 730]] }]; };
  const timeline = { type: 'board', bg: 'timeline', strokes: [{ t: 'text', c: '#1c1c1e', w: 56, s: 'The Silk Road in four dates', p: [[110, 150]] }, ...tl(0, '138 BC', 'Han envoy Zhang Qian\nsets out west', true), ...tl(3, '1271', 'Marco Polo\nsets out', false), ...tl(6, '1453', 'Ottomans take\nConstantinople', true), ...tl(9, '1877', 'Richthofen coins\n“Silk Road”', false)] };

  return [
    T('Red Sea shipping', [
      S('Two sea roads, Asia to Europe', 'focus', [M({ place: 'Asia to Europe', cam: { center: [62, 18], zoom: 2.25, bearing: 0, pitch: 0, h: 880 }, routes: drawOn(seaRoutes), pins: seaPins }), N('# Two sea roads from Asia to Europe\n- **Via Suez:** the Red Sea, then the canal\n- **Around Africa:** past the Cape of Good Hope\n- The Cape road is thousands of km longer\n\n==Choke point:== Bab-el-Mandeb, between Yemen and Djibouti'), W('Suez Canal')]),
      S('Bab-el-Mandeb', 'two', [M({ style: 'satellite', place: 'Bab-el-Mandeb', cam: { center: [43.35, 12.62], zoom: 8.1, bearing: -20, pitch: 50, h: 785 }, routes: seaRoutes, pins: [pin([43.62, 12.86], 'Yemen', undefined, { minZoom: 6 }), pin([43.18, 12.36], 'Djibouti', undefined, { minZoom: 6 })] }), W('Bab-el-Mandeb')]),
      S('The Suez Canal', 'two', [M({ style: 'satellite', place: 'Suez Canal', cam: { center: [32.42, 30.45], zoom: 8.3, bearing: 0, pitch: 45, h: 785 }, routes: seaRoutes, pins: [pin([32.3, 31.26], 'Port Said', '#0a84ff'), pin([32.27, 30.6], 'Ismailia', '#0a84ff'), pin([32.55, 29.97], 'Suez', '#0a84ff')] }), W('Suez Canal')]),
      S('The long way round', 'focus', [M({ place: 'Around Africa', cam: { center: [32, -2], zoom: 2.15, bearing: 0, pitch: 0, h: 880 }, routes: drawOn(seaRoutes, [1]), pins: seaPins }), W('Cape of Good Hope')])
    ]),
    T('The Black Sea', [
      S('Six countries, one sea', 'focus', [M({ place: 'Black Sea', cam: { center: [34, 44.3], zoom: 4.5, bearing: 0, pitch: 0, h: 880 }, paint: bsPaint }), N('# The Black Sea\n- Six countries on its shores\n- **Blue:** NATO members Romania, Bulgaria and Turkey\n- One way out to the oceans: the ==Bosporus==')]),
      S('The Bosporus', 'two', [M({ style: 'satellite', place: 'Bosporus', cam: { center: [29.05, 41.1], zoom: 10, bearing: 20, pitch: 50, h: 785 }, pins: [pin([28.98, 41.01], 'Istanbul'), pin([29.12, 41.22], 'To the Black Sea', '#0a84ff')] }), W('Bosporus')]),
      S('Who controls the straits', 'focus', [M({ place: 'Turkish Straits', cam: { center: [27.6, 40.7], zoom: 6.2, bearing: 0, pitch: 0, h: 880 }, routes: [{ pts: straits, c: '#ffd60a', dash: false, arrow: true }], texts: [{ ll: [30.4, 43.1], t: 'Black Sea', c: '#ffffff' }, { ll: [24.9, 39.2], t: 'Aegean Sea', c: '#ffffff' }], pins: [pin([29.05, 41.12], 'Bosporus', '#ffd60a'), pin([26.45, 40.2], 'Dardanelles', '#ffd60a')] }), N('# Montreux Convention, 1936\n- Turkey controls the straits\n- Merchant ships pass freely in peacetime\n- ==Limits== on warships, above all from outside the Black Sea'), W('Montreux Convention Regarding the Regime of the Straits')]),
      S('Crimea', 'two', [M({ style: 'satellite', place: 'Crimea', cam: { center: [34.2, 45.1], zoom: 7.2, bearing: 0, pitch: 30, h: 785 }, pins: [pin([33.52, 44.62], 'Sevastopol'), pin([36.55, 45.3], 'Kerch Strait', '#0a84ff')] }), W('Crimea')])
    ]),
    T('The European Union', [
      S('Who is in', 'focus', [M({ place: 'European Union', cam: { center: [14, 50], zoom: 2.9, bearing: 0, pitch: 0, h: 880 }, paint: euPaint }), N('# The European Union\n- 27 member countries\n- Newest member: Croatia, 2013\n- The UK left in 2020'), W('European Union')]),
      S('Read more', 'two', [M({ style: 'night', place: 'European Union', cam: { center: [12, 49], zoom: 3.2, bearing: -8, pitch: 30, h: 785 }, paint: euPaint }), W('European Union')])
    ]),
    T('The Silk Road', [
      S('Across Asia', 'focus', [M({ place: 'Silk Road', cam: { center: [70, 38], zoom: 3.1, bearing: 0, pitch: 0, h: 880 }, routes: [{ pts: silk, c: '#ffd60a', dash: false }], pins: silkPins }), W('Silk Road')]),
      S('Four dates', 'one', [timeline]),
      S('Samarkand', 'two', [M({ style: 'satellite', place: 'Registan, Samarkand', cam: { center: [66.9757, 39.6548], zoom: 16, bearing: 0, pitch: 55, h: 785 }, pins: [pin([66.9757, 39.6548], 'Registan')] }), W('Samarkand')])
    ])
  ];
}
