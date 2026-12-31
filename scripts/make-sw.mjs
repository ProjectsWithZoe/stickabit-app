// Runs after the build. Lists the files to save on a first visit, with a version taken from every built file.
// Stories are left out: each one is saved when it is opened.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const template = path.join(path.dirname(fileURLToPath(import.meta.url)), 'sw.template.js');
const skip = /^(sw\.js|404\.html|_not-found.*)$|\.map$/;
const story = /^stories\/(?!__next)/;
const address = (file) => `/${file}`.replace(/\.html$/, '').replace(/^\/index$/, '/');

export function writeServiceWorker(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
    .filter((f) => !skip.test(f))
    .sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(readFileSync(path.join(dir, file)));
  const shell = files.filter((f) => !story.test(f));
  const code = readFileSync(template, 'utf8')
    .replace('__VERSION__', hash.digest('hex').slice(0, 16))
    .replace("['__FILES__']", JSON.stringify(shell.map(address)));
  writeFileSync(path.join(dir, 'sw.js'), code);
  return { files: shell.length, bytes: shell.reduce((sum, f) => sum + statSync(path.join(dir, f)).size, 0) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { files, bytes } = writeServiceWorker('out');
  console.log(`Offline: ${files} files listed in sw.js, ${(bytes / 1e6).toFixed(1)} MB`);
}
