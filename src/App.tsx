import React, { useEffect } from 'react';
import { AppProvider, useAppState, useAppDispatch } from './context/AppContext';
import LoginView from './components/LoginView';
import Toolbar from './components/Toolbar';
import CodeEditor from './components/CodeEditor';
import Preview from './components/Preview';
import ChatInput from './components/ChatInput';

function MainLayout() {
  return (
    <div style={styles.layout}>
      <Toolbar />
      <div style={styles.panels}>
        <div style={styles.panel}>
          <CodeEditor />
        </div>
        <div style={styles.divider} />
        <div style={styles.panel}>
          <Preview />
        </div>
      </div>
      <ChatInput />
    </div>
  );
}

function AppContent() {
  const { loginStatus } = useAppState();
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Check login status on mount
    window.freeforge.auth.status().then(({ loggedIn }) => {
      dispatch({
        type: 'SET_LOGIN_STATUS',
        status: loggedIn ? 'logged_in' : 'logged_out',
      });
    });
  }, [dispatch]);

  if (loginStatus !== 'logged_in') {
    return <LoginView />;
  }

  return <MainLayout />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

const styles: Record<string, React.CSSProperties> = {
  layout: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: '#0f0f0f',
  },
  panels: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  panel: {
    flex: 1,
    overflow: 'hidden',
  },
  divider: {
    width: 1,
    background: '#333',
  },
};
