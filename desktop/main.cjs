const { app, BrowserWindow } = require('electron');
const path = require('node:path');
function createWindow() {
  const overlay = () => ({
    color: '#00000000',
    symbolColor: '#858993',
    height: 46,
  });
  const win = new BrowserWindow({
    width: 1380,
    height: 910,
    minWidth: 920,
    minHeight: 660,
    titleBarStyle: 'hidden',
    titleBarOverlay: overlay(),
    autoHideMenuBar: true,
    backgroundColor: '#0b0b0d',
    show: false,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.session.setPermissionRequestHandler(
    (wc, permission, callback) => callback(false),
  );
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, '../dist/index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
