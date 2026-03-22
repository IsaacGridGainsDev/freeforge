import { execSync, spawn } from 'child_process';

// Build electron TypeScript first
execSync('npx tsc -p tsconfig.electron.json', { stdio: 'inherit' });

// Launch electron
const electron = spawn('npx', ['electron', 'dist/electron/main.js'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NODE_ENV: 'development' },
});

electron.on('close', (code) => process.exit(code));
