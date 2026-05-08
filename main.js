const { app, BrowserWindow } = require('electron');
const path = require('path');

const APP_URL = 'https://lovix.app';

let mainWin = null;
let splashWin = null;

function createSplash() {
  splashWin = new BrowserWindow({
    width: 220,
    height: 220,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    center: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });
  splashWin.loadFile('splash.html');
}

function closeSplash() {
  if (splashWin && !splashWin.isDestroyed()) {
    splashWin.webContents.executeJavaScript(
      'document.body.style.transition="opacity 0.2s";document.body.style.opacity="0"'
    );
    setTimeout(() => {
      if (splashWin && !splashWin.isDestroyed()) splashWin.close();
      splashWin = null;
    }, 220);
  }
}

app.whenReady().then(() => {
  createSplash();
  setTimeout(closeSplash, 2000); // temp: replaced in Task 3
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
