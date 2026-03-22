import { BrowserWindow, net } from 'electron';
import { loadTokens } from '../auth/token-store';
import { parseSSELine, extractCodeFromMarkdown } from './stream-parser';

interface SendOptions {
  prompt: string;
  systemPrompt: string;
  mainWindow: BrowserWindow;
}

export async function sendToChatGPT({ prompt, systemPrompt, mainWindow }: SendOptions): Promise<void> {
  const tokens = loadTokens();
  if (!tokens) {
    mainWindow.webContents.send('chatgpt:error', 'Not logged in. Please connect to ChatGPT first.');
    return;
  }

  const body = JSON.stringify({
    action: 'next',
    messages: [
      {
        id: crypto.randomUUID(),
        author: { role: 'system' },
        content: { content_type: 'text', parts: [systemPrompt] },
      },
      {
        id: crypto.randomUUID(),
        author: { role: 'user' },
        content: { content_type: 'text', parts: [prompt] },
      },
    ],
    model: 'text-davinci-002-render-sha',
    parent_message_id: crypto.randomUUID(),
  });

  try {
    const request = net.request({
      method: 'POST',
      url: 'https://chat.openai.com/backend-api/conversation',
    });

    request.setHeader('Authorization', `Bearer ${tokens.accessToken}`);
    request.setHeader('Content-Type', 'application/json');
    request.setHeader('Accept', 'text/event-stream');
    request.setHeader('Cookie', `__Secure-next-auth.session-token=${tokens.sessionCookie}`);

    let fullText = '';
    let lastSentCode = '';
    let done = false;

    request.on('response', (response) => {
      if (response.statusCode === 401 || response.statusCode === 403) {
        mainWindow.webContents.send('chatgpt:error', 'Session expired. Please log in again.');
        return;
      }

      if (response.statusCode === 429) {
        mainWindow.webContents.send('chatgpt:error', 'ChatGPT is busy. Please try again in a moment.');
        return;
      }

      if (response.statusCode !== 200) {
        mainWindow.webContents.send('chatgpt:error', `Request failed with status ${response.statusCode}`);
        return;
      }

      let buffer = '';

      response.on('data', (chunk: Buffer) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const parsed = parseSSELine(line);
          if (!parsed) continue;

          if (parsed.type === 'done') {
            done = true;
            const finalCode = extractCodeFromMarkdown(fullText);
            if (finalCode !== lastSentCode) {
              mainWindow.webContents.send('chatgpt:chunk', finalCode);
            }
            mainWindow.webContents.send('chatgpt:done');
            return;
          }

          if (parsed.type === 'content' && parsed.text) {
            fullText = parsed.text;
            const code = extractCodeFromMarkdown(fullText);
            if (code !== lastSentCode) {
              // Send the full extracted code each time (replace, not append)
              mainWindow.webContents.send('chatgpt:chunk', code);
              lastSentCode = code;
            }
          }
        }
      });

      response.on('error', (err: Error) => {
        mainWindow.webContents.send('chatgpt:error', `Connection error: ${err.message}`);
      });

      response.on('end', () => {
        // Process any remaining buffer content
        if (buffer) {
          const parsed = parseSSELine(buffer);
          if (parsed?.type === 'content' && parsed.text) {
            fullText = parsed.text;
          }
        }

        if (!done) {
          if (fullText && !lastSentCode) {
            mainWindow.webContents.send('chatgpt:chunk', extractCodeFromMarkdown(fullText));
          }
          mainWindow.webContents.send('chatgpt:done');
        }
      });
    });

    request.on('error', (err: Error) => {
      mainWindow.webContents.send('chatgpt:error', `Network error: ${err.message}`);
    });

    request.write(body);
    request.end();
  } catch (err: any) {
    mainWindow.webContents.send('chatgpt:error', `Failed to send request: ${err.message}`);
  }
}
