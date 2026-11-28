// The only bridge between the page and Windows: say we are the desktop app, open links in the normal browser,
// and open the presenter window (it talks to the stage by itself, over BroadcastChannel).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('stageDesktop', {
  isDesktop: true,
  platform: process.platform,
  openExternal: url => ipcRenderer.invoke('open-external', url),
  openPresenter: () => ipcRenderer.invoke('open-presenter')
});
