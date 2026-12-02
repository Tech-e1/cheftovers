import { app, BrowserWindow, ipcMain } from 'electron';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3456;
let server = null;

function getBaseDir() {
  return app.isPackaged ? process.resourcesPath : app.getAppPath();
}

function getStoragePath() {
  const userDataDir = app.getPath('userData');
  const dir = path.join(userDataDir, 'cheftovers');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, 'localStorage-backup.json');
}

async function waitForServer(port, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(`http://localhost:${port}/`);
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server failed to start');
}

async function startServer() {
  const baseDir = getBaseDir();
  const serverPath = path.join(baseDir, '.output', 'server', 'index.mjs');
  server = spawn('node', [serverPath], {
    cwd: baseDir,
    env: { ...process.env, PORT: String(PORT), BASE_DIR: baseDir },
    stdio: 'pipe',
  });
  server.stdout.on('data', (d) => console.log(`[nitro] ${d.toString().trim()}`));
  server.stderr.on('data', (d) => console.error(`[nitro] ${d.toString().trim()}`));
  await waitForServer(PORT);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.mjs'),
    },
  });
  win.loadURL(`http://localhost:${PORT}`);
}

// IPC handlers for native storage backup/restore
ipcMain.handle('storage:write-backup', async (event, data) => {
  try {
    const storagePath = getStoragePath();
    fs.writeFileSync(storagePath, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    console.error('Storage write backup error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('storage:read-backup', async () => {
  try {
    const storagePath = getStoragePath();
    if (fs.existsSync(storagePath)) {
      const data = fs.readFileSync(storagePath, 'utf-8');
      return { success: true, data };
    }
    return { success: false, error: 'No backup file found' };
  } catch (error) {
    console.error('Storage read backup error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('storage:clear-backup', async () => {
  try {
    const storagePath = getStoragePath();
    if (fs.existsSync(storagePath)) {
      fs.unlinkSync(storagePath);
    }
    return { success: true };
  } catch (error) {
    console.error('Storage clear backup error:', error);
    return { success: false, error: error.message };
  }
});

app.whenReady().then(async () => {
  try {
    await startServer();
    createWindow();
  } catch (err) {
    console.error('Failed to start:', err);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (server) server.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (server) server.kill();
});
