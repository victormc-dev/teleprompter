import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  dialog: {
    openFile: () => ipcRenderer.invoke('dialog:openFile'),
    saveFile: (content: string) => ipcRenderer.invoke('dialog:saveFile', content),
  },
  app: {
    getPath: (name: string) => ipcRenderer.invoke('app:getPath', name),
    getUserDataPath: () => ipcRenderer.invoke('app:getUserDataPath'),
  },
});
