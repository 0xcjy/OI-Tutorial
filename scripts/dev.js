import { createServer } from 'node:http';
import { readFile, watch } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createAI, openStore } from './ai.js';
import { createLogin } from './login.js';
import { createCommunity, openCommunityStore } from './community.js';

try { process.loadEnvFile(); } catch (err) { if (err.code !== 'ENOENT') throw err; }
const local = process.argv.includes('--local') && process.env.NODE_ENV !== 'production';
const db = openCommunityStore(openStore());
const login = local ? null : createLogin(process.env);
const ai = createAI({ local, db, login, config: process.env });
const community = createCommunity({ db, login, local, config: process.env });
const build = () => execFileSync(process.execPath, ['scripts/build.js'], { stdio: 'inherit' });
if (local) build();
let timer;
if (local) for (const dir of ['docs', 'assets', 'scripts']) {
  watch(dir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => { try { build(); } catch { console.error('修复后保存以重新构建'); } }, 150);
  });
}
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { return res.writeHead(400).end(); }
  if (path.startsWith('/api/ai')) return ai(req, res, path);
  if (path.startsWith('/api/comments') || path.startsWith('/api/feedback') || path.startsWith('/api/community/')) return community(req, res, path);
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  const file = resolve('dist', path === '/' ? 'index.html' : '.' + path);
  if (!file.startsWith(resolve('dist') + sep)) return res.writeHead(403).end();
  readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('Not found');
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(data);
  });
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
