// Builds the website (docs/) used by GitHub Pages, the Windows app and the Claude preview.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs');
const R = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const cp = (from, to) => { fs.mkdirSync(path.dirname(path.join(OUT, to)), { recursive: true }); fs.copyFileSync(path.join(ROOT, from), path.join(OUT, to)); };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

const js = fs.readdirSync(path.join(ROOT, 'src/js')).sort().map(f => `/* ${f} */\n` + R('src/js/' + f)).join('\n');
const app = `(() => {\n${js}\nwindow.Stage = { App, Topics, I18n, tx, txn, worldFC, bordersFC, goScene, setLayout, stepScene, Palette, Library, Ink, Notes, Presenter, PresenterWin, importLibrary, parseGeo, fileYear, densify, GeoFiles, Thumbs, Overview, FileDB, Facts, Theme, ESRI_IMG, moveScene, duplicateScene, deleteScene, deleteTopic, setSceneFly, Handout };\n})();\n`;
const version = crypto.createHash('sha1').update(app + R('src/shell.html')).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(OUT, 'app.js'), app);
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true }); cp('build/world.js', 'data/world.js');
cp('node_modules/maplibre-gl/dist/maplibre-gl.js', 'vendor/maplibre-gl.js');
cp('node_modules/maplibre-gl/dist/maplibre-gl.css', 'vendor/maplibre-gl.css');
cp('node_modules/topojson-client/dist/topojson-client.min.js', 'vendor/topojson-client.min.js');
cp('node_modules/pdfjs-dist/build/pdf.min.js', 'vendor/pdf.min.js');
cp('node_modules/pdfjs-dist/build/pdf.worker.min.js', 'vendor/pdf.worker.min.js');
cp('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'vendor/inter.woff2');
cp('node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2', 'vendor/inter-ext.woff2');
for (const f of ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png']) cp('assets/icons/' + f, 'icons/' + f);

const html = R('src/shell.html')
  .replace('<!--LIB_SCRIPTS-->', '')
  .replace('<!--MAPLIBRE_CSS-->', `<link rel="stylesheet" href="vendor/maplibre-gl.css?v=${version}">`)
  .replace('<!--BODY_SCRIPTS-->', ['vendor/maplibre-gl.js', 'vendor/topojson-client.min.js', 'data/world.js', 'app.js'].map(s => `<script src="${s}?v=${version}"></script>`).join('\n'));
fs.writeFileSync(path.join(OUT, 'index.html'), html);

fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: 'Stage', short_name: 'Stage', description: 'Explain the world: globe, maps, Wikipedia, whiteboard and your files, side by side.',
  id: './', start_url: './', scope: './', display: 'standalone', display_override: ['standalone', 'minimal-ui'], orientation: 'any',
  background_color: '#050506', theme_color: '#050506', categories: ['education', 'productivity'],
  icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 1));

const core = ['./', 'index.html', 'app.js', 'data/world.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/topojson-client.min.js', 'vendor/inter.woff2', 'manifest.webmanifest', 'icons/icon-192.png'];
fs.writeFileSync(path.join(OUT, 'sw.js'), `/* Stage offline cache: the app itself works without a connection; maps, search and Wikipedia stay live */
const V = 'stage-${version}', CORE = ${JSON.stringify(core)};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('docs/ built', version, (app.length / 1024).toFixed(0) + ' KB app.js');
