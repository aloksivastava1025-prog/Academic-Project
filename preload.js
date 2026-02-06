// Electron preload script
// This script runs in an isolated context and provides a secure bridge
// between the renderer process and the main process

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // Platform info
    platform: process.platform,

    // App version
    getVersion: () => ipcRenderer.invoke('get-version'),

    // Window controls (if needed)
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close'),
});

// Log that preload script has loaded
console.log('EMFT Visualization Platform - Preload script loaded');
