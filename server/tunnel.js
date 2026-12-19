import fs from 'node:fs';
import os from 'node:os';
import { bin, install, Tunnel } from 'cloudflared';

let activeTunnel = null;
let publicUrl = '';
let tunnelStatus = 'stopped'; // 'stopped' | 'starting' | 'ready' | 'error'
let tunnelError = '';

export function getLanUrls(port) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const iface of nets[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        urls.push(`http://${iface.address}:${port}`);
      }
    }
  }
  return urls;
}

export function getTunnelState(port) {
  return {
    publicUrl,
    tunnelStatus,
    tunnelError,
    lanUrls: getLanUrls(port),
  };
}

export function stopPublicTunnel() {
  if (activeTunnel) {
    try {
      activeTunnel.stop();
    } catch {
      // ignore stop errors
    }
    activeTunnel = null;
  }
  publicUrl = '';
  tunnelStatus = 'stopped';
  tunnelError = '';
}

export async function startPublicTunnel(port) {
  stopPublicTunnel();
  tunnelStatus = 'starting';
  tunnelError = '';

  try {
    if (!fs.existsSync(bin)) {
      await install(bin);
    }

    const t = Tunnel.quick(`http://localhost:${port}`);
    activeTunnel = t;

    t.on('url', (url) => {
      publicUrl = url;
      tunnelStatus = 'ready';
      tunnelError = '';
      console.log(`Public Mobile URL ready: ${url}`);
    });

    t.on('error', (err) => {
      tunnelError = err instanceof Error ? err.message : String(err);
      if (!publicUrl) {
        tunnelStatus = 'error';
      }
      console.error('Cloudflare tunnel error:', tunnelError);
    });

    t.on('exit', (code) => {
      if (activeTunnel === t) {
        activeTunnel = null;
        if (tunnelStatus !== 'stopped') {
          tunnelStatus = 'stopped';
        }
      }
      if (code && code !== 0) {
        console.log(`Cloudflare tunnel exited with code ${code}`);
      }
    });

    // Wait briefly (up to 8s) for initial URL so startup logs and immediate /api/admin/me calls already have it
    await new Promise((resolve) => {
      if (publicUrl) return resolve();
      const timeout = setTimeout(resolve, 8000);
      t.once('url', () => {
        clearTimeout(timeout);
        resolve();
      });
      t.once('error', () => {
        clearTimeout(timeout);
        resolve();
      });
    });
  } catch (err) {
    tunnelStatus = 'error';
    tunnelError = err instanceof Error ? err.message : String(err);
    console.error('Failed to start Cloudflare tunnel:', tunnelError);
  }

  return getTunnelState(port);
}
