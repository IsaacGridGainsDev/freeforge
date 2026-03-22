import { session } from 'electron';
import { extractCodeFromMarkdown } from './stream-parser';

// Playwright is lazy-loaded to avoid bundling it when not needed
let playwrightModule: any = null;

async function getPlaywright(): Promise<any> {
  if (!playwrightModule) {
    playwrightModule = require('playwright');
  }
  return playwrightModule;
}

interface FallbackOptions {
  prompt: string;
  onChunk: (code: string) => void;
  onDone: () => void;
  onError: (error: string) => void;
}

let isRunning = false;
const queue: FallbackOptions[] = [];

async function extractElectronCookies(): Promise<Array<{ name: string; value: string; domain: string; path: string }>> {
  const defaultSession = session.defaultSession;
  const cookies = await defaultSession.cookies.get({ domain: '.openai.com' });
  return cookies.map((c) => ({
    name: c.name,
    value: c.value,
    domain: c.domain || '.openai.com',
    path: c.path || '/',
  }));
}

async function runFallback(options: FallbackOptions): Promise<void> {
  const { prompt, onChunk, onDone, onError } = options;
  isRunning = true;

  try {
    const pw = await getPlaywright();
    const cookies = await extractElectronCookies();

    const browser = await pw.chromium.launch({ headless: true });
    const context = await browser.newContext();
    await context.addCookies(
      cookies.map((c) => ({
        ...c,
        url: `https://chat.openai.com`,
      }))
    );

    const page = await context.newPage();
    await page.goto('https://chat.openai.com', { timeout: 30000 });

    // Wait for the chat textarea
    const textarea = await page.waitForSelector('textarea, [contenteditable="true"]', {
      timeout: 15000,
    });
    if (!textarea) throw new Error('Could not find chat input');

    await textarea.fill(prompt);
    await page.keyboard.press('Enter');

    // Wait for response to start
    await page.waitForTimeout(3000);

    // Poll for response completion (max 60s)
    let lastText = '';
    let stableCount = 0;

    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(1000);

      // Get the last assistant message
      const messages = await page.$$('[data-message-author-role="assistant"]');
      if (messages.length === 0) continue;

      const lastMessage = messages[messages.length - 1];
      const text = await lastMessage.textContent() || '';

      if (text === lastText) {
        stableCount++;
        if (stableCount >= 3) break; // Response is complete
      } else {
        stableCount = 0;
        lastText = text;
        onChunk(extractCodeFromMarkdown(text));
      }
    }

    if (lastText) {
      onChunk(extractCodeFromMarkdown(lastText));
    }

    await browser.close();
    onDone();
  } catch (err: any) {
    onError(`Fallback failed: ${err.message}`);
  } finally {
    isRunning = false;
    processQueue();
  }
}

function processQueue() {
  if (isRunning || queue.length === 0) return;
  const next = queue.shift()!;
  runFallback(next);
}

export function sendViaPlaywright(options: FallbackOptions): void {
  if (isRunning) {
    queue.push(options);
  } else {
    runFallback(options);
  }
}
