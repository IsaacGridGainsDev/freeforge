import React from 'react';
import { useFramework } from '../hooks/useFramework';
import { useAppState, useAppDispatch } from '../context/AppContext';
import type { Framework } from '../prompts/templates';

const frameworks: { id: Framework; label: string }[] = [
  { id: 'react', label: 'React' },
  { id: 'angular', label: 'Angular' },
  { id: 'solid', label: 'Solid' },
];

export default function Toolbar() {
  const { framework, switchFramework } = useFramework();
  const { loginStatus } = useAppState();
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    await window.freeforge.auth.logout();
    dispatch({ type: 'SET_LOGIN_STATUS', status: 'logged_out' });
  };

  return (
    <div style={styles.toolbar}>
      <div style={styles.left}>
        <span style={styles.logo}>F</span>
        <div style={styles.toggleGroup}>
          {frameworks.map((fw) => (
            <button
              key={fw.id}
              onClick={() => switchFramework(fw.id)}
              style={{
                ...styles.toggleBtn,
                ...(framework === fw.id ? styles.toggleActive : {}),
              }}
            >
              {fw.label}
            </button>
          ))}
        </div>
      </div>
      <div style={styles.right}>
        <div style={styles.status}>
          <span
            style={{
              ...styles.dot,
              background: loginStatus === 'logged_in' ? '#22c55e' : '#ef4444',
            }}
          />
          <span style={styles.statusText}>
            {loginStatus === 'logged_in' ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        {loginStatus === 'logged_in' && (
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    background: '#1a1a1a',
    borderBottom: '1px solid #333',
    height: 52,
    // @ts-ignore electron drag region
    '-webkit-app-region': 'drag',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    // @ts-ignore electron drag region
    '-webkit-app-region': 'no-drag',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 700,
    color: '#fff',
    lineHeight: '32px',
    textAlign: 'center',
  },
  toggleGroup: {
    display: 'flex',
    background: '#252525',
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  toggleBtn: {
    padding: '6px 16px',
    borderRadius: 6,
    background: 'transparent',
    color: '#999',
    fontSize: 13,
    fontWeight: 500,
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  toggleActive: {
    background: '#6366f1',
    color: '#fff',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    // @ts-ignore electron drag region
    '-webkit-app-region': 'no-drag',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
  },
  statusText: {
    fontSize: 12,
    color: '#999',
  },
  logoutBtn: {
    padding: '4px 12px',
    borderRadius: 6,
    background: '#252525',
    color: '#999',
    fontSize: 12,
    border: '1px solid #333',
    cursor: 'pointer',
  },
};
