import React from 'react';
import {
  SandpackProvider,
  SandpackPreview,
} from '@codesandbox/sandpack-react';
import { useAppState } from '../context/AppContext';
import type { Framework } from '../prompts/templates';

function getFiles(framework: Framework, code: string): Record<string, string> {
  if (!code) {
    return {
      '/App.tsx': `export default function App() { return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#666',fontFamily:'sans-serif'}}>Generate a component to see the preview</div> }`,
    };
  }

  switch (framework) {
    case 'react':
      return {
        '/App.tsx': code,
      };

    case 'solid':
      return {
        '/App.tsx': code,
      };

    case 'angular':
      // Angular needs a wrapper to bootstrap the component
      return {
        '/src/app.component.ts': code,
        '/src/main.ts': `
import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';
bootstrapApplication(AppComponent);
        `.trim(),
      };

    default:
      return { '/App.tsx': code };
  }
}

function getTemplate(framework: Framework): 'react-ts' | 'angular' | 'solid' {
  switch (framework) {
    case 'angular':
      return 'angular';
    case 'solid':
      return 'solid';
    default:
      return 'react-ts';
  }
}

export default function Preview() {
  const { code, framework, isGenerating } = useAppState();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.label}>Preview</span>
        {isGenerating && <span style={styles.generating}>Generating...</span>}
      </div>
      <div style={styles.preview}>
        <SandpackProvider
          key={`${framework}-${code.slice(0, 50)}`}
          template={getTemplate(framework)}
          files={getFiles(framework, code)}
          theme="dark"
          options={{
            externalResources: [
              'https://cdn.tailwindcss.com',
            ],
          }}
        >
          <SandpackPreview
            style={{ height: '100%', border: 'none' }}
            showOpenInCodeSandbox={false}
            showRefreshButton={true}
          />
        </SandpackProvider>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#1a1a1a',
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
  generating: {
    fontSize: 12,
    color: '#6366f1',
    animation: 'pulse 1.5s infinite',
  },
  preview: {
    flex: 1,
    overflow: 'hidden',
  },
};
