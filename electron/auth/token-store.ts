import { safeStorage, app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

interface StoredTokens {
  accessToken: string;
  sessionCookie: string;
  timestamp: number;
}

const TOKEN_FILE = path.join(app.getPath('userData'), 'auth.enc');

export function saveTokens(accessToken: string, sessionCookie: string): void {
  const data: StoredTokens = {
    accessToken,
    sessionCookie,
    timestamp: Date.now(),
  };
  const json = JSON.stringify(data);

  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(json);
    fs.writeFileSync(TOKEN_FILE, encrypted);
  } else {
    // Fallback: base64 (not secure, but functional for dev)
    fs.writeFileSync(TOKEN_FILE, Buffer.from(json).toString('base64'));
  }
}

export function loadTokens(): StoredTokens | null {
  if (!fs.existsSync(TOKEN_FILE)) return null;

  try {
    const raw = fs.readFileSync(TOKEN_FILE);
    let json: string;

    if (safeStorage.isEncryptionAvailable()) {
      json = safeStorage.decryptString(raw);
    } else {
      json = Buffer.from(raw.toString(), 'base64').toString();
    }

    return JSON.parse(json) as StoredTokens;
  } catch {
    clearTokens();
    return null;
  }
}

export function clearTokens(): void {
  if (fs.existsSync(TOKEN_FILE)) {
    fs.unlinkSync(TOKEN_FILE);
  }
}
