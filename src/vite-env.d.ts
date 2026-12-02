/// <reference types="vite/client" />

interface CapacitorPlugin {
  writeFile: (options: { path: string; data: string; directory?: unknown; recursive?: boolean }) => Promise<unknown>;
  readFile: (options: { path: string; directory?: unknown }) => Promise<{ data: string }>;
  deleteFile: (options: { path: string; directory?: unknown }) => Promise<unknown>;
  set: (options: { key: string; value: string }) => Promise<unknown>;
  get: (options: { key: string }) => Promise<{ value: string | null }>;
  remove: (options: { key: string }) => Promise<unknown>;
  clear: () => Promise<unknown>;
  keys: () => Promise<{ keys: string[] }>;
  share: (options: { title?: string; text?: string; url?: string; dialogTitle?: string }) => Promise<unknown>;
}

interface Capacitor {
  Plugins: {
    Filesystem: CapacitorPlugin;
    Directory: Record<string, string>;
    Share: CapacitorPlugin;
    Preferences: CapacitorPlugin;
  };
  getPlatform: () => string;
}

interface Window {
  Capacitor?: Capacitor;
}