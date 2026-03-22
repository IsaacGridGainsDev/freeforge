import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('freeforge', {
  auth: {
    login: () => ipcRenderer.invoke('auth:login'),
    status: () => ipcRenderer.invoke('auth:status'),
    logout: () => ipcRenderer.invoke('auth:logout'),
  },
  chatgpt: {
    send: (prompt: string, framework: string) =>
      ipcRenderer.invoke('chatgpt:send', prompt, framework),
    onChunk: (callback: (chunk: string) => void) => {
      const listener = (_event: any, chunk: string) => callback(chunk);
      ipcRenderer.on('chatgpt:chunk', listener);
      return () => ipcRenderer.removeListener('chatgpt:chunk', listener);
    },
    onDone: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on('chatgpt:done', listener);
      return () => ipcRenderer.removeListener('chatgpt:done', listener);
    },
    onError: (callback: (error: string) => void) => {
      const listener = (_event: any, error: string) => callback(error);
      ipcRenderer.on('chatgpt:error', listener);
      return () => ipcRenderer.removeListener('chatgpt:error', listener);
    },
  },
});
