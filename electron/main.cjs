const { app, BrowserWindow, protocol, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { createAresOnlineServer } = require('./wsServer.cjs');

let localOnlineServer = null;
let localOnlineInfo = null;

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const DIST_DIR = path.join(__dirname, '..', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function createWindow() {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    fullscreen: true,
    title: 'Ares Hero',
    backgroundColor: '#160a24',
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });

  win.loadURL('app://ares-hero/index.html');
}

app.whenReady().then(() => {
  protocol.handle('app', async (request) => {
    const url = new URL(request.url);
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === '/' || relPath === '') relPath = '/index.html';

    const safeRel = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(DIST_DIR, safeRel);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const data = await fs.promises.readFile(filePath);

    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(data.length),
      },
    });
  });

  ipcMain.handle('online:start-local', async (_ev, port = 8787) => {
    if (localOnlineServer && localOnlineInfo) {
      return { ...localOnlineInfo, running: true };
    }
    const srv = createAresOnlineServer();
    try {
      const info = await srv.start(Number(port) || 8787, '0.0.0.0');
      localOnlineServer = srv;
      localOnlineInfo = info;
      return { ...info, running: true };
    } catch (err) {
      // Fallback to random available port if 8787 is already in use
      try {
        const info = await srv.start(0, '0.0.0.0');
        localOnlineServer = srv;
        localOnlineInfo = info;
        return { ...info, running: true };
      } catch (err2) {
        return { ok: false, running: false, error: err2?.message || err?.message || 'Erro ao abrir servidor' };
      }
    }
  });

  ipcMain.handle('online:stop-local', async () => {
    if (localOnlineServer) {
      await localOnlineServer.stop();
      localOnlineServer = null;
      localOnlineInfo = null;
    }
    return { ok: true, running: false };
  });

  ipcMain.handle('online:status-local', async () => {
    if (localOnlineServer && localOnlineInfo) {
      return { ...localOnlineInfo, running: true };
    }
    return { ok: true, running: false };
  });

  ipcMain.handle('window:toggle-fullscreen', () => {
    const win = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0];
    if (win) {
      win.setFullScreen(!win.isFullScreen());
      return win.isFullScreen();
    }
    return false;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  if (localOnlineServer) {
    localOnlineServer.stop().catch(() => {});
    localOnlineServer = null;
    localOnlineInfo = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
