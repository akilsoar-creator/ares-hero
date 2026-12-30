const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aresOnline', {
  startLocalServer: (port = 8787) => ipcRenderer.invoke('online:start-local', port),
  stopLocalServer: () => ipcRenderer.invoke('online:stop-local'),
  getLocalStatus: () => ipcRenderer.invoke('online:status-local'),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
});
