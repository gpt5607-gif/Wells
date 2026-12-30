// Local server: static files + /api. Uses DATABASE_URL if set, otherwise a local database in ~/.wells-dev.
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* no .env: defaults below */ }
process.env.WELLS_LOCAL = '1';
const { handle } = await import('../api/_lib/app.js');
if (!process.env.DATABASE_URL) {
  process.env.ADMIN_ID ||= 'wellsadmin';
  process.env.ADMIN_PASSWORD ||= 'wells-admin';
  const { useDriver } = await import('../api/_lib/db.js');
  const { localDriver } = await import('./local-db.mjs');
  const dir = path.join(homedir(), '.wells-dev', 'db');
  await mkdir(dir, { recursive: true });
  useDriver(await localDriver(dir));
  console.log('Local database: ' + dir);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const port = Number(process.env.PORT || 5173);
http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) return handle(req, res);
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    else if (!path.extname(p)) p += '.html'; // same as cleanUrls in vercel.json
    const file = path.join(ROOT, p), type = TYPES[path.extname(file)];
    if (!type || !file.startsWith(ROOT + path.sep)) throw new Error('blocked');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, 'localhost', () => console.log('http://localhost:' + port));
