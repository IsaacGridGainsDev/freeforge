import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Browser dev mock — when not running in Electron, simulate the API
if (!window.freeforge) {
  (window as any).freeforge = {
    auth: {
      login: async () => ({ success: true }),
      status: async () => ({ loggedIn: false }),
      logout: async () => ({ success: true }),
    },
    chatgpt: {
      send: async () => {},
      onChunk: () => () => {},
      onDone: () => () => {},
      onError: () => () => {},
    },
  };
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
