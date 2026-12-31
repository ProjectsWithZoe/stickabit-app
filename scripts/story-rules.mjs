import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { storySchema } from '../src/content/schema.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXPORT = /^r-.*-posts-only-.*\.(md|json)$/;
const RUN = 8;

const ADVICE = /you should|we recommend|best option|you must|reddit|borrow more|—/i;
const FEELINGS = /\b(feel\w*|stress\w*|anxi\w*|worr(y|ied|ies|ying)|scared|afraid|asham\w*|shame|guilt\w*|depress\w*|overwhelm\w*|hopeless|panic\w*|mental|lonely|suicid\w*|relaps\w*|addict\w*)\b/i;
const MONEY = /[£$]\s?(\d[\d,]*(?:\.\d+)?)/g;

const words = (text) => text.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) ?? [];
const runs = (text) => { const w = words(text); return w.slice(RUN - 1).map((_, i) => w.slice(i, i + RUN).join(' ')); };
const rounded = (n) => n === 0 || Number(n.toPrecision(2)) === n;

/**
 * The posts in Zoe's exports, which sit beside this repo and are never committed.
 * @param {string[]} dirs
 * @returns {{ id: string, author: string, text: string }[]}
 */
export function readPosts(dirs = [join(ROOT, '..'), ROOT]) {
  return dirs.flatMap((dir) => readdirSync(dir).filter((f) => EXPORT.test(f)).sort().flatMap((file) => {
    const raw = readFileSync(join(dir, file), 'utf8');
    if (file.endsWith('.json')) return JSON.parse(raw).posts.map((p) => ({ id: p.id, author: p.author, text: `${p.title}\n${p.body ?? ''}` }));
    return raw.split(/^## (?=.*\n+u\/)/m).slice(1).map((part) => ({
      id: /\/comments\/([a-z0-9]+)/.exec(part)?.[1] ?? '', author: /^u\/(\S+)/m.exec(part)[1], text: part.replace(/^u\/.*$/m, ''),
    }));
  }));
}

/** Every piece of text in a value, with the path to it. */
function* texts(value, path = '') {
  if (typeof value === 'string') yield [path, value];
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* texts(v, path ? `${path}.${k}` : k);
}
function* numbers(value, path) {
  if (typeof value === 'number') yield [path, value];
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (k !== 'ratePercent') yield* numbers(v, `${path}.${k}`);
}

/**
 * Checks every story file. Messages never repeat a username or a post.
 * @param {{ dir?: string, posts?: { id: string, author: string, text: string }[] }} [options]
 * @returns {{ file: string, field: string, message: string }[]}
 */
export function checkStories({ dir = join(ROOT, 'content/stories'), posts = [] } = {}) {
  const problems = [];
  const authors = new Set(posts.map((p) => p.author.toLowerCase()).filter((a) => a.length > 3 && a !== '[deleted]'));
  const known = new Set(posts.flatMap((p) => runs(p.text)));
  const slugs = new Map();
  const orders = new Map();
  if (!existsSync(dir)) return [{ file: dir, field: '', message: 'This folder is missing.' }];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const add = (field, message) => problems.push({ file, field, message });
    let data;
    try { data = JSON.parse(readFileSync(join(dir, file), 'utf8')); } catch (error) { add('', `Not valid JSON. ${error.message}`); continue; }
    const parsed = storySchema.safeParse(data);
    if (!parsed.success) { for (const i of parsed.error.issues) add(i.path.join('.'), i.message); continue; }
    const s = parsed.data;
    const fromPost = s.basis === 'post';
    if (file !== `${String(s.order).padStart(2, '0')}-${s.slug}.json`) add('slug', 'The file name needs to be the order, a dash and the slug.');
    if (slugs.has(s.slug)) add('slug', `Already used by ${slugs.get(s.slug)}.`);
    if (orders.has(s.order)) add('order', `Already used by ${orders.get(s.order)}.`);
    slugs.set(s.slug, file);
    orders.set(s.order, file);
    if (s.options.length < 2) add('options', 'Needs 2 to 4 options.');
    if (s.situation.startsWith('Example: ') === fromPost) add('situation', fromPost ? 'Only made-up stories start with "Example: ".' : 'A made-up story starts with "Example: ".');
    if (fromPost && s.support.includes('crisis')) add('support', 'Stories from posts hold money facts only.');
    if (fromPost && !s.support.includes('gambling') && /gambl/i.test(`${s.question} ${s.situation}`)) add('support', 'A story about gambling losses needs "gambling".');
    if (fromPost) {
      for (const [path, n] of numbers(s.snapshot, 'snapshot')) if (!rounded(n)) add(path, 'Round to two significant figures.');
      for (const field of ['question', 'situation']) if ([...s[field].matchAll(MONEY)].some((m) => !rounded(Number(m[1].replaceAll(',', ''))))) add(field, 'Round money to two significant figures.');
    }
    // Source titles belong to other sites, so they are not checked for wording.
    for (const [path, text] of texts({ ...s, sources: [], slug: s.slug.replaceAll('-', ' ') })) {
      if (ADVICE.test(text)) add(path, 'Sounds like advice, names where it came from or has a long dash.');
      if (FEELINGS.test(text)) add(path, 'Mentions feelings or health. Keep to money facts.');
      if (runs(text).some((r) => known.has(r))) add(path, `Shares ${RUN} words in a row with a post.`);
      const tokens = text.toLowerCase().match(/[a-z0-9_-]+/g) ?? [];
      if (tokens.some((t) => authors.has(t))) add(path, 'Contains a username from the posts.');
    }
  }
  return problems;
}
