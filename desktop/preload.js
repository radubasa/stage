// The only bridge between the page and Windows: say we are the desktop app, and open links in the normal browser.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('stageDesktop', {
  isDesktop: true,
  platform: process.platform,
  openExternal: url => ipcRenderer.invoke('open-external', url)
});
