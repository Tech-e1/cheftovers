"use client";

declare global {
  interface Window {
    StorageBackup?: {
      backupLocalStorage: () => Promise<{ [key: string]: string }>;
      restoreLocalStorage: () => Promise<{ [key: string]: string }>;
      clearBackup: () => Promise<void>;
    };
    electronStorage?: {
      backupLocalStorage: (data: { [key: string]: string }) => Promise<{ success: boolean; error?: string }>;
      restoreLocalStorage: () => Promise<{ success: boolean; data?: string; error?: string }>;
      clearBackup: () => Promise<{ success: boolean; error?: string }>;
    };
  }
}

export const backupToNativeStorage = async () => {
  // Electron: use file-based backup via IPC
  if (typeof window !== 'undefined' && window.electronStorage) {
    try {
      const data: { [key: string]: string } = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          data[key] = localStorage.getItem(key) || '';
        }
      }
      const result = await window.electronStorage.backupLocalStorage(data);
      if (result.success) {
        console.log('Successfully backed up to Electron native storage');
        return true;
      }
      console.error('Electron backup failed:', result.error);
      return false;
    } catch (error) {
      console.error('Error backing up to Electron native storage:', error);
      return false;
    }
  }

  // Capacitor (Android): use StorageBackup plugin
  if (typeof window !== 'undefined' && window.Capacitor && window.StorageBackup) {
    try {
      const result = await window.StorageBackup.backupLocalStorage();
      console.log('Successfully backed up to native storage:', result);
      return true;
    } catch (error) {
      console.error('Error backing up to native storage:', error);
      return false;
    }
  }

  console.warn('No native storage backend available (not Electron, not Capacitor)');
  return false;
};

export const restoreFromNativeStorage = async () => {
  // Electron: use file-based restore via IPC
  if (typeof window !== 'undefined' && window.electronStorage) {
    try {
      const result = await window.electronStorage.restoreLocalStorage();
      if (result.success && result.data) {
        const data = JSON.parse(result.data);
        for (const [key, value] of Object.entries(data)) {
          localStorage.setItem(key, value);
        }
        console.log('Successfully restored from Electron native storage');
        return true;
      }
      console.error('Electron restore failed:', result.error);
      return false;
    } catch (error) {
      console.error('Error restoring from Electron native storage:', error);
      return false;
    }
  }

  // Capacitor (Android): use StorageBackup plugin
  if (typeof window !== 'undefined' && window.Capacitor && window.StorageBackup) {
    try {
      const result = await window.StorageBackup.restoreLocalStorage();
      console.log('Successfully restored from native storage:', result);
      return true;
    } catch (error) {
      console.error('Error restoring from native storage:', error);
      return false;
    }
  }

  console.warn('No native storage backend available (not Electron, not Capacitor)');
  return false;
};

export const clearNativeStorageBackup = async () => {
  // Electron: clear file-based backup
  if (typeof window !== 'undefined' && window.electronStorage) {
    try {
      const result = await window.electronStorage.clearBackup();
      if (result.success) {
        console.log('Successfully cleared Electron native storage backup');
        return true;
      }
      console.error('Electron clear backup failed:', result.error);
      return false;
    } catch (error) {
      console.error('Error clearing Electron native storage backup:', error);
      return false;
    }
  }

  // Capacitor (Android): use StorageBackup plugin
  if (typeof window !== 'undefined' && window.Capacitor && window.StorageBackup) {
    try {
      await window.StorageBackup.clearBackup();
      console.log('Successfully cleared native storage backup');
      return true;
    } catch (error) {
      console.error('Error clearing native storage backup:', error);
      return false;
    }
  }

  console.warn('No native storage backend available (not Electron, not Capacitor)');
  return false;
};
