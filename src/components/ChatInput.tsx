import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { useChatGPT } from '../hooks/useChatGPT';

export default function ChatInput() {
  const [input, setInput] = useState('');
  const { isGenerating, error, prompt: lastPrompt } = useAppState();
  const { generate } = useChatGPT();

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;
    generate(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div style={styles.container}>
      {error && (
        <div style={styles.error}>
          <span>{error}</span>
          <button
            onClick={() => { const p = lastPrompt || input.trim(); if (p) generate(p); }}
            style={styles.retryBtn}
          >
            Retry
          </button>
        </div>
      )}
      <div style={styles.inputRow}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the UI you want to generate..."
          disabled={isGenerating}
          style={{
            ...styles.input,
            opacity: isGenerating ? 0.6 : 1,
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={isGenerating || !input.trim()}
          style={{
            ...styles.sendBtn,
            opacity: isGenerating || !input.trim() ? 0.5 : 1,
          }}
        >
          {isGenerating ? (
            <span style={styles.spinner} />
          ) : (
            'Send'
          )}
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    borderTop: '1px solid #333',
    background: '#1a1a1a',
    padding: '8px 16px 12px',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    marginBottom: 8,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 8,
    color: '#ef4444',
    fontSize: 13,
  },
  retryBtn: {
    padding: '4px 12px',
    borderRadius: 4,
    background: 'rgba(239,68,68,0.2)',
    color: '#ef4444',
    fontSize: 12,
    border: '1px solid rgba(239,68,68,0.3)',
    cursor: 'pointer',
    marginLeft: 12,
    flexShrink: 0,
  },
  inputRow: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: 12,
    border: '1px solid #333',
    background: '#252525',
    color: '#e5e5e5',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  sendBtn: {
    padding: '12px 24px',
    borderRadius: 12,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  spinner: {
    width: 16,
    height: 16,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
    display: 'inline-block',
  },
};
