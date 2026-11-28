// Stage for Windows: the same app as the website, in its own window, with web pages and DuckDuckGo allowed inside panes.
const { app, BrowserWindow, protocol, net, session, shell, ipcMain, Menu, screen } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const APP_DIR = path.join(__dirname, 'app');
const SMOKE = process.env.STAGE_SMOKE;

protocol.registerSchemesAsPrivileged([{ scheme: 'stage', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);
app.setAppUserModelId('app.stage.desktop');
app.userAgentFallback = app.userAgentFallback + ' Stage/2.0';
if (SMOKE) { app.commandLine.appendSwitch('enable-unsafe-swiftshader'); app.commandLine.appendSwitch('ignore-gpu-blocklist'); }
if (!SMOKE && !app.requestSingleInstanceLock()) app.quit();

let win, presenter;
const isWeb = u => /^https?:\/\//i.test(u || '');

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 720, minHeight: 500, backgroundColor: '#050506', title: 'Stage',
    icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, webviewTag: true, spellcheck: true }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadURL('stage://app/index.html');
  // links that ask for a new window open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (isWeb(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('stage://')) { e.preventDefault(); if (isWeb(url)) shell.openExternal(url); } });
  // web panes are locked-down browser views: no Node, no preload, web addresses only
  win.webContents.on('will-attach-webview', (e, prefs, params) => {
    delete prefs.preload; prefs.nodeIntegration = false; prefs.contextIsolation = true; prefs.sandbox = true;
    if (!isWeb(params.src)) e.preventDefault();
  });
  // a link inside a web pane that wants a new window opens in the same pane, so Back works
  win.webContents.on('did-attach-webview', (e, wc) => {
    wc.setWindowOpenHandler(({ url }) => { if (isWeb(url)) wc.loadURL(url); return { action: 'deny' }; });
    wc.on('will-navigate', (ev, url) => { if (!isWeb(url)) ev.preventDefault(); });
  });
  win.on('closed', () => { if (presenter && !presenter.isDestroyed()) presenter.destroy(); win = null; });
  if (SMOKE) smoke();
}

// The presenter view: the same page with #presenter, on the other screen when there is one (the laptop while
// the stage is on the TV). It needs nothing from Windows, so it gets no preload; it follows the stage over BroadcastChannel.
function openPresenter() {
  if (presenter && !presenter.isDestroyed()) { if (presenter.isMinimized()) presenter.restore(); presenter.show(); presenter.focus(); return; }
  const here = win ? screen.getDisplayMatching(win.getBounds()) : screen.getPrimaryDisplay();
  const other = screen.getAllDisplays().find(d => d.id !== here.id), wa = (other || here).workArea;
  const width = Math.min(1200, wa.width), height = Math.min(780, wa.height);
  presenter = new BrowserWindow({
    x: Math.round(wa.x + (wa.width - width) / 2), y: Math.round(wa.y + (wa.height - height) / 2), width, height, minWidth: 480, minHeight: 360,
    backgroundColor: '#050506', title: 'Stage · Presenter', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false }
  });
  presenter.once('ready-to-show', () => { if (other) presenter.maximize(); presenter.show(); });
  presenter.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  presenter.webContents.on('will-navigate', e => e.preventDefault());
  presenter.on('closed', () => { presenter = null; });
  presenter.loadURL('stage://app/index.html#presenter');
}

app.whenReady().then(() => {
  protocol.handle('stage', req => {
    let p = decodeURIComponent(new URL(req.url).pathname); if (p === '/' || p === '') p = '/index.html';
    const file = path.normalize(path.join(APP_DIR, p));
    if (!file.startsWith(APP_DIR)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  // embedded players and pages may also arrive as plain frames: let them load
  session.defaultSession.webRequest.onHeadersReceived((d, cb) => {
    const h = d.responseHeaders || {};
    if (d.resourceType === 'subFrame') for (const k of Object.keys(h)) {
      const lk = k.toLowerCase();
      if (lk === 'x-frame-options') delete h[k];
      if (lk === 'content-security-policy') h[k] = h[k].map(v => v.replace(/frame-ancestors[^;]*;?/gi, ''));
    }
    cb({ responseHeaders: h });
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Stage', submenu: [
    { role: 'reload' }, { role: 'forceReload' }, { role: 'toggleDevTools' }, { type: 'separator' },
    { role: 'togglefullscreen' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'quit' }
  ] }]));
  createWindow();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
ipcMain.handle('open-external', (e, url) => { if (isWeb(url)) shell.openExternal(url); });
ipcMain.handle('open-presenter', e => { if (win && e.sender === win.webContents) openPresenter(); });

/* used only by the build machine to check the app starts and renders */
function smoke() {
  const fs = require('fs'), out = process.env.STAGE_SMOKE;
  const log = []; win.webContents.on('console-message', (e) => { const m = e.message || ''; if (/error/i.test(e.level || '') ) log.push(m); });
  win.webContents.on('render-process-gone', (e, d) => { log.push('GONE ' + d.reason); });
  setTimeout(async () => {
    try {
      const info = await win.webContents.executeJavaScript(`(async () => {
        const r = { desktop: !!window.stageDesktop, panes: Stage.App.panes.map(p => p.kind()), topics: Stage.App.topics.length };
        Stage.setLayout('two'); Stage.App.panes[1].set({ type: 'search', q: 'Ottoman Empire' }); await new Promise(res => setTimeout(res, 1500));
        r.webview = !!document.querySelector('webview'); r.webviewSrc = document.querySelector('webview')?.getAttribute('src');
        window.stageDesktop.openPresenter(); await new Promise(res => setTimeout(res, 2500));
        r.storage = (() => { try { localStorage.setItem('x', '1'); return localStorage.getItem('x'); } catch (e) { return 'ERR ' + e.message; } })();
        return r; })()`);
      info.presenterWindow = !!presenter && !presenter.isDestroyed();
      if (info.presenterWindow) info.presenterTitle = await presenter.webContents.executeJavaScript('document.title + " | " + (document.querySelector("#pvName")?.textContent || "")');
      log.unshift(JSON.stringify(info));
      const img = await win.webContents.capturePage(); fs.writeFileSync(out + '.png', img.toPNG());
    } catch (e) { log.push('SMOKE ERROR ' + e.message); }
    fs.writeFileSync(out + '.txt', log.join('\n')); app.quit();
  }, 9000);
}
