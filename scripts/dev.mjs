// Serves the site and its function on http://localhost:5173. Reads GEMINI_API_KEY from .env.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

if (existsSync('.env')) process.loadEnvFile(); else console.warn('No .env file: the AI is off.');
globalThis.Netlify = { env: { get: (name) => process.env[name] } };
const { default: ai } = await import('../netlify/functions/ai.mjs');
const { scores } = await import('../netlify/lib/scores.mjs');

// The local leaderboard only lives until the server stops
const saved = new Map();
const store = {
  list: async () => ({ blobs: [...saved.keys()].map((key) => ({ key })) }),
  get: async (key) => JSON.parse(saved.get(key)),
  setJSON: async (key, value) => { saved.set(key, JSON.stringify(value)); },
  delete: async (key) => { saved.delete(key); },
};
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.mp4': 'video/mp4' };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:5173');
  if (url.pathname.startsWith('/api/')) {
    if (url.pathname === '/api/visit') { res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"number":34}'); return; } // not a real visit
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    if (url.pathname === '/api/scores') {
      const { status = 200, ...data } = await scores(JSON.parse(Buffer.concat(chunks)), store);
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
      return;
    }
    const response = await ai(new Request(url, { method: 'POST', body: Buffer.concat(chunks) }));
    res.writeHead(response.status, { 'Content-Type': 'application/json' }).end(await response.text());
    return;
  }
  const path = normalize(url.pathname.replace(/\/$/, '/index.html'));
  const type = TYPES[extname(path)];
  const file = type && await readFile(join(process.cwd(), path)).catch(() => null);
  const [, from, to] = (file && req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)) || [];
  if (from) { // browsers ask for videos in pieces
    const end = Math.min(Number(to || file.length - 1), file.length - 1);
    res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${from}-${end}/${file.length}` }).end(file.subarray(Number(from), end + 1));
    return;
  }
  res.writeHead(file ? 200 : 404, { 'Content-Type': type ?? 'text/plain', 'Cache-Control': 'no-store' }).end(file || 'Not found');
}).listen(5173, '127.0.0.1', () => console.log('http://localhost:5173'));
