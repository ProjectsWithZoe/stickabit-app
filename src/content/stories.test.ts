import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { STEPS } from './steps';
import { storySchema } from './schema';
import { loadStories } from './stories';
import { checkStories, readPosts } from '../../scripts/story-rules.mjs';

const ready = {
  slug: 'one', order: 1, status: 'ready', basis: 'made-up', country: 'UK', question: 'One?', topics: ['saving'],
  snapshot: { currency: 'GBP', household: null, work: null, income: null, debts: [], savings: null, goals: [], outgoings: [] }, situation: 'Example: one.',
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

test('every story file follows the rules, and the first 15 keep their places', () => {
  expect(checkStories()).toEqual([]);
  const stories = loadStories({ includeDrafts: true });
  expect(stories.map((s) => s.order)).toEqual(stories.map((_, i) => i + 1));
  const madeUp = stories.filter((s) => s.basis === 'made-up');
  expect(madeUp.map((s) => s.order)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  for (const s of madeUp) expect(s.sources.length, s.slug).toBeGreaterThan(0);
});

test.each([
  ['a missing section', { snapshot: undefined }],
  ['a section nobody knows', { mood: 'low' }],
  ['a debt without all its parts', { snapshot: { ...ready.snapshot, debts: [{ type: 'Loan' }] } }],
  ['a guess written as text', { snapshot: { ...ready.snapshot, savings: 'about 500' } }],
  ['five options', { options: Array.from({ length: 5 }, () => ready.options[0]) }],
])('the format turns away %s', (_, patch) => {
  expect(storySchema.safeParse(ready).success).toBe(true);
  expect(storySchema.safeParse({ ...ready, ...patch }).success).toBe(false);
});

const post = { ...ready, basis: 'post', status: 'draft', lastChecked: null, situation: 'A loan of £2,000.' };
test.each([
  ['situation', { situation: 'Example: one.' }],
  ['situation', { situation: 'A loan of £2,134.' }],
  ['snapshot.savings', { snapshot: { ...ready.snapshot, savings: 1234 } }],
  ['ask.0', { ask: ['Do you feel worried?'] }],
  ['options.0.good', { options: [{ name: 'A', good: 'The best option.', but: 'No.' }, ready.options[1]] }],
  ['support', { support: ['crisis'] }],
  ['support', { question: 'I lost it gambling. What now?' }],
  ['question', { question: 'What does someone_online think?' }],
  ['situation', { situation: 'I owe a lot of money to my very kind neighbour.' }],
])('the check names the file and %s', (field, patch) => {
  const posts = [{ id: 'x', author: 'someone_online', text: 'Hi. I owe a lot of money to my very kind neighbour and more.' }];
  expect(checkStories({ dir: folder({ '01-one.json': post }), posts })).toEqual([]);
  const found = checkStories({ dir: folder({ '01-one.json': { ...post, ...patch } }), posts });
  expect(found).toMatchObject([{ file: '01-one.json', field }]);
  expect(JSON.stringify(found)).not.toContain('someone_online');
});

test('posts can be read from both kinds of export', () => {
  const dir = folder({
    'r-a-posts-only-1.md': '# r/A\n\n## Title\nu/some_name · 3 points · 4 comments · https://www.reddit.com/r/A/comments/abc1/title/\n\nBody.\n',
    'r-b-posts-only-1.json': { posts: [{ id: 'abc2', author: 'other_name', title: 'Two', body: 'Text.' }] },
  });
  expect(readPosts([dir])).toMatchObject([{ id: 'abc1', author: 'some_name' }, { id: 'abc2', author: 'other_name' }]);
});

const research = readPosts();
test.skipIf(!research.length)('no story carries a username or a run of 8 words from the posts', () => {
  expect(checkStories({ posts: research }).map((p) => `${p.file} ${p.field}`)).toEqual([]);
});

test('the small steps are the same neutral four', () => {
  expect(STEPS.map((s) => s.label)).toEqual(['Check a balance', 'Read a statement', 'Open a letter', 'Write down a question for a free adviser']);
});
