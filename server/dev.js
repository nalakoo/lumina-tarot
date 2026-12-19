import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const viteCmd = isWin ? 'npx.cmd' : 'npx';

const server = spawn('node', ['server/index.js'], { stdio: 'inherit' });
const client = spawn(viteCmd, ['vite'], { stdio: 'inherit', shell: isWin });

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
