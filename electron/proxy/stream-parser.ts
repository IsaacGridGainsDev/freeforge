/**
 * Parses SSE stream from ChatGPT's backend-api/conversation endpoint.
 * Extracts code from markdown fences in the streamed response.
 */

export interface ParsedChunk {
  type: 'content' | 'done' | 'error';
  text?: string;
}

export function parseSSELine(line: string): ParsedChunk | null {
  if (!line.startsWith('data: ')) return null;

  const data = line.slice(6).trim();
  if (data === '[DONE]') return { type: 'done' };

  try {
    const parsed = JSON.parse(data);
    const content = parsed?.message?.content?.parts?.[0];
    if (typeof content === 'string') {
      return { type: 'content', text: content };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Extract code from markdown fences in the full accumulated response.
 * Returns the code block content, or the full text if no fence found.
 */
export function extractCodeFromMarkdown(text: string): string {
  // Match ```lang\n...code...\n```
  const fenceMatch = text.match(/```\w*\n([\s\S]*?)```/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }

  // Try without language specifier
  const simpleFence = text.match(/```\n?([\s\S]*?)```/);
  if (simpleFence) {
    return simpleFence[1].trim();
  }

  // No fence found — return as-is
  return text.trim();
}
