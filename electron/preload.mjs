import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronStorage', {
  backupLocalStorage: (data) => ipcRenderer.invoke('storage:write-backup', data),
  restoreLocalStorage: () => ipcRenderer.invoke('storage:read-backup'),
  clearBackup: () => ipcRenderer.invoke('storage:clear-backup'),
});
