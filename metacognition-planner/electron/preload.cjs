const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Generic proxy for Replicate to avoid CORS
    replicate: (req) => ipcRenderer.invoke('replicate-request', req)
});
