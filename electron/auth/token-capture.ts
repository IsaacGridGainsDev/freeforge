import { BrowserWindow, session } from 'electron';
import { saveTokens } from './token-store';

interface CapturedAuth {
  accessToken: string;
  sessionCookie: string;
}

export function openLoginWindow(parentWindow: BrowserWindow): Promise<CapturedAuth> {
  return new Promise((resolve, reject) => {
    const loginWin = new BrowserWindow({
      width: 500,
      height: 700,
      parent: parentWindow,
      modal: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    let capturedToken: string | null = null;
    let capturedCookie: string | null = null;

    // Intercept requests to capture the Authorization header
    const filter = { urls: ['https://chat.openai.com/*', 'https://chatgpt.com/*'] };

    loginWin.webContents.session.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
      const authHeader = details.requestHeaders['Authorization'];
      if (authHeader && authHeader.startsWith('Bearer ') && authHeader.length > 20) {
        capturedToken = authHeader.replace('Bearer ', '');
      }
      callback({ requestHeaders: details.requestHeaders });
    });

    // Also watch for the session cookie
    const checkCookies = async () => {
      try {
        const cookies = await loginWin.webContents.session.cookies.get({
          domain: '.openai.com',
        });
        const sessionCookie = cookies.find(
          (c) => c.name === '__Secure-next-auth.session-token'
        );
        if (sessionCookie) {
          capturedCookie = sessionCookie.value;
        }
      } catch {}
    };

    // Check periodically for both token and cookie
    const interval = setInterval(async () => {
      await checkCookies();
      if (capturedToken && capturedCookie) {
        clearInterval(interval);
        saveTokens(capturedToken, capturedCookie);
        loginWin.close();
        resolve({ accessToken: capturedToken, sessionCookie: capturedCookie });
      }
    }, 1000);

    // Also check on navigation
    loginWin.webContents.on('did-navigate', async () => {
      await checkCookies();
      if (capturedToken && capturedCookie) {
        clearInterval(interval);
        saveTokens(capturedToken, capturedCookie);
        loginWin.close();
        resolve({ accessToken: capturedToken, sessionCookie: capturedCookie });
      }
    });

    loginWin.on('closed', () => {
      clearInterval(interval);
      if (!capturedToken) {
        reject(new Error('Login window closed without capturing token'));
      }
    });

    loginWin.loadURL('https://chat.openai.com/auth/login');
  });
}
