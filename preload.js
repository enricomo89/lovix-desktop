const { contextBridge, ipcRenderer } = require('electron');

const ALLOWED_CHANNELS = ['window-minimize', 'window-maximize', 'window-close'];

contextBridge.exposeInMainWorld('__lovixDesktop', {
  platform: process.platform,
  ipc: (channel) => {
    if (ALLOWED_CHANNELS.includes(channel)) {
      ipcRenderer.send(channel);
    }
  },
});
