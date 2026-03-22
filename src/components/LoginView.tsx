import React, { useState } from 'react';
import { useAppDispatch } from '../context/AppContext';

export default function LoginView() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await window.freeforge.auth.login();
      if (result.success) {
        dispatch({ type: 'SET_LOGIN_STATUS', status: 'logged_in' });
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>F</div>
        <h1 style={styles.title}>FreeForge</h1>
        <p style={styles.subtitle}>AI-powered UI generator</p>
        <p style={styles.description}>
          Connect your ChatGPT account to generate React, Angular, and SolidJS
          components from natural language descriptions.
        </p>
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Connecting...' : 'Connect to ChatGPT'}
        </button>
        {error && <p style={styles.error}>{error}</p>}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: '#0f0f0f',
  },
  card: {
    textAlign: 'center',
    maxWidth: 420,
    padding: 48,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 28,
    fontWeight: 700,
    color: '#fff',
    margin: '0 auto 24px',
    lineHeight: '64px',
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    marginBottom: 8,
    color: '#e5e5e5',
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    marginBottom: 24,
  },
  description: {
    fontSize: 14,
    color: '#777',
    lineHeight: 1.6,
    marginBottom: 32,
  },
  button: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px 32px',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
    transition: 'opacity 0.2s',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 16,
  },
};
