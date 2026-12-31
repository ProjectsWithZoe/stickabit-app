// Serves the built site from out/ the way a static host does. For tests and local checks.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const root = path.resolve('out');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
};

function find(url) {
  const clean = path.normalize(decodeURIComponent(new URL(url, 'http://x').pathname));
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  return [base, `${base}.html`, path.join(base, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
}

const port = Number(process.env.PORT ?? 4173);
createServer((req, res) => {
  const file = find(req.url ?? '/');
  const target = file ?? path.join(root, '404.html');
  res.writeHead(file ? 200 : 404, { 'content-type': types[path.extname(target)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
  createReadStream(target).pipe(res);
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
