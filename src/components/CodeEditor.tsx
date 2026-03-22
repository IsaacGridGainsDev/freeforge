import React from 'react';
import Editor from '@monaco-editor/react';
import { useAppState, useAppDispatch } from '../context/AppContext';

const languageMap: Record<string, string> = {
  react: 'typescriptreact',
  angular: 'typescript',
  solid: 'typescriptreact',
};

export default function CodeEditor() {
  const { code, framework, isGenerating } = useAppState();
  const dispatch = useAppDispatch();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  const handleDownload = () => {
    const ext = framework === 'angular' ? '.ts' : '.tsx';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Component${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.label}>
          {framework.charAt(0).toUpperCase() + framework.slice(1)} Component
        </span>
        <div style={styles.actions}>
          <button onClick={handleCopy} style={styles.btn} title="Copy code">
            Copy
          </button>
          <button onClick={handleDownload} style={styles.btn} title="Download file">
            Download
          </button>
        </div>
      </div>
      <div style={styles.editorWrap}>
        <Editor
          height="100%"
          language={languageMap[framework]}
          value={code}
          onChange={(value) => {
            if (!isGenerating && value !== undefined) {
              dispatch({ type: 'SET_CODE', code: value });
            }
          }}
          theme="vs-dark"
          options={{
            readOnly: isGenerating,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            padding: { top: 12 },
            renderWhitespace: 'none',
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            overviewRulerBorder: false,
          }}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#1e1e1e',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    background: '#252525',
    borderBottom: '1px solid #333',
  },
  label: {
    fontSize: 12,
    color: '#999',
    fontWeight: 500,
  },
  actions: {
    display: 'flex',
    gap: 6,
  },
  btn: {
    padding: '4px 10px',
    borderRadius: 4,
    background: '#333',
    color: '#ccc',
    fontSize: 11,
    border: 'none',
    cursor: 'pointer',
  },
  editorWrap: {
    flex: 1,
    overflow: 'hidden',
  },
};
