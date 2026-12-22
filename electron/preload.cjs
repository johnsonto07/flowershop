// Preload: exposes a tiny, read-only bridge. The renderer works the same
// in a plain browser, where window.flowershop is undefined.
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('flowershop', {
  platform: process.platform,
  isElectron: true,
});
