// Serves the built site the way a static host does. For tests and local checks.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
};

export function serve(dir, port) {
  const root = path.resolve(dir);
  const find = (url) => {
    const base = path.join(root, path.normalize(decodeURIComponent(new URL(url, 'http://x').pathname)));
    if (base !== root && !base.startsWith(root + path.sep)) return null;
    return [base, `${base}.html`, path.join(base, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
  };
  const server = createServer((req, res) => {
    const file = find(req.url ?? '/');
    const target = file ?? path.join(root, '404.html');
    res.writeHead(file ? 200 : 404, { 'content-type': types[path.extname(target)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
    createReadStream(target).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, () => resolve({ port: server.address().port, close: () => { server.close(); server.closeAllConnections(); } }));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { port } = await serve('out', Number(process.env.PORT ?? 4173));
  console.log(`Serving out/ on http://localhost:${port}`);
}
