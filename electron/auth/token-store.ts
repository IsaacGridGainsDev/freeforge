import { safeStorage, app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

interface StoredTokens {
  accessToken: string;
  sessionCookie: string;
  timestamp: number;
}

let _tokenFile: string | null = null;
function getTokenFile(): string {
  if (!_tokenFile) {
    _tokenFile = path.join(app.getPath('userData'), 'auth.enc');
  }
  return _tokenFile;
}

export function saveTokens(accessToken: string, sessionCookie: string): void {
  const data: StoredTokens = {
    accessToken,
    sessionCookie,
    timestamp: Date.now(),
  };
  const json = JSON.stringify(data);

  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(json);
    fs.writeFileSync(getTokenFile(), encrypted);
  } else {
    // Fallback: base64 (not secure, but functional for dev)
    fs.writeFileSync(getTokenFile(), Buffer.from(json).toString('base64'));
  }
}

export function loadTokens(): StoredTokens | null {
  if (!fs.existsSync(getTokenFile())) return null;

  try {
    const raw = fs.readFileSync(getTokenFile());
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
  if (fs.existsSync(getTokenFile())) {
    fs.unlinkSync(getTokenFile());
  }
}
