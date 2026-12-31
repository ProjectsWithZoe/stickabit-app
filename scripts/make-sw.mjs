// Runs after the build. Lists every built file for offline use, with a version taken from what is in them.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const template = path.join(path.dirname(fileURLToPath(import.meta.url)), 'sw.template.js');
const skip = /^(sw\.js|404\.html|_not-found.*)$|\.map$/;
const address = (file) => `/${file}`.replace(/\.html$/, '').replace(/^\/index$/, '/');

export function writeServiceWorker(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
    .filter((f) => !skip.test(f))
    .sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(path.join(dir, file)));
  const code = readFileSync(template, 'utf8')
    .replace('__VERSION__', hash.digest('hex').slice(0, 16))
    .replace("['__FILES__']", JSON.stringify(files.map(address)));
  writeFileSync(path.join(dir, 'sw.js'), code);
  return files.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(`Offline: ${writeServiceWorker('out')} files listed in sw.js`);
