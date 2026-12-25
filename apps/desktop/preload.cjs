// @ts-check
const { contextBridge, ipcRenderer } = require('electron')

/** @type {import('../renderer/shared/ipc.ts').ElectronAPI} */
const api = {
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  getState: () => ipcRenderer.invoke('state:get'),
  saveSettings: changes => ipcRenderer.invoke('settings:save', changes),
  onState(listener) {
    /** @param {Electron.IpcRendererEvent} _event @param {Partial<import('../renderer/shared/ipc.ts').State>} changes */
    const receive = (_event, changes) => listener(changes)
    ipcRenderer.on('state', receive)
    return () => ipcRenderer.off('state', receive)
  },
  getActions: () => ipcRenderer.invoke('command:actions'),
  runAction: label => ipcRenderer.invoke('command:run', label),
  getApplications: () => ipcRenderer.invoke('command:applications'),
  openApplication: name => ipcRenderer.invoke('command:open-application', name),
  getFolders: () => ipcRenderer.invoke('command:folders'),
  openFolder: label => ipcRenderer.invoke('command:open-folder', label),
}

contextBridge.exposeInMainWorld('electronAPI', api)
