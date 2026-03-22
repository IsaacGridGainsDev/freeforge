import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { openLoginWindow } from './auth/token-capture';
import { loadTokens, clearTokens } from './auth/token-store';
import { sendToChatGPT } from './proxy/chatgpt-api';

let mainWindow: BrowserWindow | null = null;

const isDev = process.env.NODE_ENV !== 'production' || !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f0f0f',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173/');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  // Auth handlers
  ipcMain.handle('auth:login', async () => {
    if (!mainWindow) return { success: false, error: 'No window' };
    try {
      const result = await openLoginWindow(mainWindow);
      return { success: true, hasToken: !!result.accessToken };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('auth:status', () => {
    const tokens = loadTokens();
    return { loggedIn: !!tokens };
  });

  ipcMain.handle('auth:logout', () => {
    clearTokens();
    return { success: true };
  });

  // ChatGPT proxy handler
  ipcMain.handle('chatgpt:send', async (_event, prompt: string, systemPrompt: string) => {
    if (!mainWindow) return;
    await sendToChatGPT({ prompt, systemPrompt, mainWindow });
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
