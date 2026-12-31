import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { STEPS } from './steps';
import { loadStories } from './stories';

const ready = {
  slug: 'one', order: 1, status: 'ready', question: 'One?', topics: ['saving'], situation: 'Example: one.',
  options: [{ name: 'A', good: 'Yes.', but: 'No.' }, { name: 'B', good: 'Yes.', but: 'No.' }],
  ask: ['Why?'], support: [], sources: [{ title: 'MoneyHelper', url: 'https://www.moneyhelper.org.uk/' }], lastChecked: '2026-12-31', adviserChecked: false,
};
const folder = (files: Record<string, unknown>) => {
  const dir = mkdtempSync(join(tmpdir(), 'stories-'));
  for (const [name, story] of Object.entries(files)) writeFileSync(join(dir, name), typeof story === 'string' ? story : JSON.stringify(story));
  return dir;
};

test('ready stories load in order and drafts stay out', () => {
  const dir = folder({ 'b.json': { ...ready, slug: 'two', order: 2 }, 'a.json': ready, 'c.json': { ...ready, slug: 'three', order: 3, status: 'draft', lastChecked: null } });
  expect(loadStories({ dir }).map((s) => s.slug)).toEqual(['one', 'two']);
  expect(loadStories({ dir, includeDrafts: true }).map((s) => s.slug)).toEqual(['one', 'two', 'three']);
});

test.each([
  ['a last checked date', { lastChecked: null }],
  ['a source', { sources: [] }],
  ['two options', { options: [ready.options[0]] }],
])('a ready story without %s stops the build and names the file', (_, patch) => {
  expect(() => loadStories({ dir: folder({ 'a.json': ready, 'broken.json': { ...ready, slug: 'x', order: 2, ...patch } }) })).toThrow(/broken\.json/);
});

test('a file that is not a story stops the build and names the file', () => {
  expect(() => loadStories({ dir: folder({ 'bad.json': '{"slug":' }) })).toThrow(/bad\.json/);
});

test('two stories cannot share an address or a place in the order', () => {
  expect(() => loadStories({ dir: folder({ 'a.json': ready, 'b.json': { ...ready, order: 2 } }) })).toThrow(/b\.json/);
  expect(() => loadStories({ dir: folder({ 'a.json': ready, 'b.json': { ...ready, slug: 'two' } }) })).toThrow(/b\.json/);
});

test('a build with nothing ready stops', () => {
  expect(() => loadStories({ dir: folder({ 'a.json': { ...ready, status: 'draft' } }) })).toThrow('Mark at least one story ready before building.');
});

test('the 15 stories are in place, neutral and sourced', () => {
  const stories = loadStories({ includeDrafts: true });
  expect(stories.map((s) => s.order)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  for (const s of stories) {
    expect(s.situation, s.slug).toMatch(/^Example: /);
    expect(s.options, s.slug).toHaveLength(3);
    expect(s.sources.length, s.slug).toBeGreaterThan(0);
    expect(JSON.stringify(s), s.slug).not.toMatch(/you should|we recommend|best option|you must|reddit|borrow more|—/i);
    if (/gambl/i.test(s.question)) expect(s.support).toContain('gambling');
  }
});

test('the small steps are the same neutral four', () => {
  expect(STEPS.map((s) => s.label)).toEqual(['Check a balance', 'Read a statement', 'Open a letter', 'Write down a question for a free adviser']);
});
