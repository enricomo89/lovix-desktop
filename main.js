const { app, BrowserWindow, WebContentsView, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

const TITLEBAR_HEIGHT = 38;
const APP_URL = 'https://lovix.app';

let mainWin = null;
let contentView = null;
let tray = null;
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

function getWindowSize() {
  const { screen } = require('electron');
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  return {
    width: Math.round(width * 0.5),
    height: Math.round(height * 0.5),
  };
}

function createMainWindow() {
  const { width, height } = getWindowSize();

  mainWin = new BrowserWindow({
    width,
    height,
    minWidth: 800,
    minHeight: 600,
    center: true,
    frame: false,
    roundedCorners: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWin.loadFile('titlebar.html');

  contentView = new WebContentsView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });
  mainWin.contentView.addChildView(contentView);

  function resizeContentView() {
    const [w, h] = mainWin.getContentSize();
    contentView.setBounds({ x: 0, y: TITLEBAR_HEIGHT, width: w, height: h - TITLEBAR_HEIGHT });
  }

  mainWin.on('resize', resizeContentView);
  resizeContentView();

  contentView.webContents.loadURL(APP_URL);

  contentView.webContents.once('did-finish-load', () => {
    mainWin.show();
    closeSplash();
  });

  mainWin.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWin.hide();
    }
  });

  ipcMain.on('window-minimize', () => mainWin.minimize());
  ipcMain.on('window-maximize', () => {
    mainWin.isMaximized() ? mainWin.unmaximize() : mainWin.maximize();
  });
  ipcMain.on('window-close', () => mainWin.hide());
}

function createTray() {
  const iconPath = path.join(__dirname, 'assets', 'icon.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('LOVIX');

  const menu = Menu.buildFromTemplate([
    { label: 'Open LOVIX', click: () => { mainWin.show(); mainWin.focus(); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } },
  ]);
  tray.setContextMenu(menu);

  tray.on('click', () => {
    if (mainWin.isVisible()) {
      mainWin.focus();
    } else {
      mainWin.show();
    }
  });
}

app.whenReady().then(() => {
  createSplash();
  createMainWindow();
  createTray();
});

app.on('window-all-closed', () => {
  // tray keeps app alive — do not quit here
});

app.on('before-quit', () => {
  app.isQuitting = true;
});

app.on('activate', () => {
  if (mainWin) mainWin.show();
});
