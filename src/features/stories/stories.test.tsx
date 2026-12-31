import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Story } from '@/content/schema';
import { loadData } from '@/data/store';
import { chooseStep } from '@/domain/actions';
import { twoDebts } from '@/domain/fixtures';
import { emptyData } from '@/domain/types';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { Home } from '../welcome/Home';
import { toList } from './listItem';
import { StoryList } from './StoryList';
import { StoryPage } from './StoryPage';

beforeEach(() => setToday(2026, 12, 24));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const blank: Story['snapshot'] = { currency: 'GBP', household: null, work: null, income: null, debts: [], savings: null, goals: [], outgoings: [] };
const story = (patch: Partial<Story> = {}): Story => ({
  slug: 'one', order: 1, status: 'ready', basis: 'made-up', country: 'UK', question: 'One?', topics: ['saving'], snapshot: blank, situation: 'Example: one.',
  options: [{ name: 'Alpha', good: 'Quick.', but: 'Costly.' }, { name: 'Beta', good: 'Cheap.', but: 'Slow.' }],
  ask: ['Why?'], support: [], sources: [{ title: 'MoneyHelper', url: 'https://www.moneyhelper.org.uk/' }], lastChecked: '2026-12-31', adviserChecked: false, ...patch,
});
const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

const questions = () => screen.queryAllByRole('heading', { level: 2 }).map((h) => h.textContent);
const pick = (group: string, name: string) => userEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name }));
const mixed = () => toList([
  story({ slug: 'a', order: 1, question: 'US saving?', country: 'US' }),
  story({ slug: 'b', order: 2, question: 'Canada?', country: 'other' }),
  story({ slug: 'c', order: 3, question: 'Not stated?', country: null }),
  story({ slug: 'd', order: 4, question: 'UK behind?', topics: ['behind'] }),
  story({ slug: 'e', order: 5, question: 'UK saving?', topics: ['spending', 'saving'] }),
]);
const many = (n: number) => toList(Array.from({ length: n }, (_, i) => story({ slug: `s${i + 1}`, order: i + 1, question: `Story ${i + 1}?`, country: i < 25 ? 'UK' : 'US' })));

test('UK stories come first, then not stated, then US, then other', async () => {
  await renderWith(<StoryList stories={mixed()} />);
  expect(questions()).toEqual(['UK behind?', 'UK saving?', 'Not stated?', 'US saving?', 'Canada?']);
});

test('topic and country work together, start on All and say how many there are', async () => {
  await renderWith(<StoryList stories={mixed()} />);
  for (const group of ['Topic', 'Country']) expect(within(screen.getByRole('group', { name: group })).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('5 stories');
  await pick('Topic', 'Saving');
  expect(questions()).toEqual(['UK saving?', 'Not stated?', 'US saving?', 'Canada?']);
  await pick('Country', 'UK');
  expect(questions()).toEqual(['UK saving?']);
  expect(screen.getByRole('status')).toHaveTextContent(/^1 story$/);
  await pick('Country', 'Other or not stated');
  expect(questions()).toEqual(['Not stated?', 'Canada?']);
  await pick('Topic', 'Behind on payments');
  expect(questions()).toEqual([]);
  expect(screen.getByRole('status')).toHaveTextContent('No stories here. Try another topic or country.');
  await pick('Topic', 'All');
  await pick('Country', 'All');
  expect(questions()).toHaveLength(5);
});

test('a long list opens 20 at a time and moves focus to the first new story', async () => {
  await renderWith(<StoryList stories={many(45)} />);
  expect(questions()).toHaveLength(20);
  expect(screen.getByRole('status')).toHaveTextContent('45 stories');
  await tap('Show more');
  expect(questions()).toHaveLength(40);
  expect(screen.getByRole('link', { name: /^Story 21\?/ })).toHaveFocus();
  await tap('Show more');
  expect(questions()).toHaveLength(45);
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
});

test('changing a filter goes back to the first 20', async () => {
  await renderWith(<StoryList stories={many(60)} />);
  await tap('Show more');
  await pick('Country', 'US');
  expect(questions()).toHaveLength(20);
  expect(questions()[0]).toBe('Story 26?');
  expect(within(screen.getByRole('group', { name: 'Country' })).getByRole('button', { name: 'US' })).toHaveFocus();
});

test('options look alike: same heading level, same classes apart from colour, good and but on each', async () => {
  await renderWith(<StoryPage story={story()} />);
  const headings = screen.getAllByRole('heading', { level: 3 });
  expect(headings.map((h) => h.textContent)).toEqual(['Alpha', 'Beta']);
  expect(new Set(headings.map((h) => h.className)).size).toBe(1);
  expect(screen.getAllByText('Good:')).toHaveLength(2);
  expect(screen.getAllByText('But:')).toHaveLength(2);
});

test('specialist support comes before the situation', async () => {
  await renderWith(<StoryPage story={story({ support: ['crisis', 'gambling'] })} />);
  const support = screen.getByRole('region', { name: 'Talk to someone now' });
  expect(within(support).getByRole('link', { name: /116 123/ })).toHaveAttribute('href', 'tel:116123');
  expect(within(support).getByRole('link', { name: /0808 8020 133/ })).toBeVisible();
  expect(support.compareDocumentPosition(screen.getByText('Example: one.')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('each page says where the story came from', async () => {
  const { unmount } = await renderWith(<StoryPage story={story()} />);
  expect(screen.getByText('Made-up example.')).toBeVisible();
  unmount();
  await renderWith(<StoryPage story={story({ basis: 'post' })} />);
  expect(screen.getByText('Based on a post someone shared online, reworded with figures rounded.')).toBeVisible();
  expect(screen.queryByText('Made-up example.')).toBeNull();
});

test('the list does not call every story made up', async () => {
  await renderWith(<StoryList stories={toList([story()])} />);
  expect(screen.getByText(/Some are made-up examples and some are based on posts people shared online/)).toBeVisible();
});

test('at a glance shows only what is known', async () => {
  await renderWith(<StoryPage story={story({ country: 'US', snapshot: {
    ...blank, currency: 'USD', work: 'Full-time', income: { amount: 6000, period: 'month', tax: 'after' }, savings: 0,
    debts: [{ type: 'Credit card', amount: 11000, ratePercent: 27, monthlyPayment: 300 }, { type: 'Loan', amount: null, ratePercent: null, monthlyPayment: null }],
    goals: [{ name: 'Emergency fund', amount: 1000, by: 'In a year' }], outgoings: [{ name: 'Rent', monthly: 1800 }],
  } })} />);
  const glance = screen.getByRole('region', { name: 'At a glance' });
  expect(within(glance).getAllByRole('term').map((t) => t.textContent)).toEqual(['Country', 'Work', 'Income', 'Debts', 'Savings', 'Goals', 'Monthly costs']);
  for (const words of ['United States', '$6,000 a month after tax', 'Credit card: $11,000 at 27%, $300 a month', 'Loan', 'None', 'Emergency fund: $1,000, in a year', 'Rent: $1,800']) expect(within(glance).getByText(words)).toBeVisible();
});

test('at a glance stays away when nothing is known, and UK goes without saying', async () => {
  const { unmount } = await renderWith(<StoryPage story={story()} />);
  expect(screen.queryByRole('region', { name: 'At a glance' })).toBeNull();
  unmount();
  await renderWith(<StoryPage story={story({ snapshot: { ...blank, savings: 500 } })} />);
  expect(screen.queryByText('Country')).toBeNull();
  expect(screen.getByText('£500')).toBeVisible();
});

test('a story without sources leaves that heading out', async () => {
  await renderWith(<StoryPage story={story({ status: 'draft', lastChecked: null, sources: [] })} />);
  expect(screen.queryByRole('heading', { name: 'Where the facts come from' })).toBeNull();
  expect(screen.getByText('Draft. Not checked yet.')).toBeVisible();
});

test('says when it was checked, and by an adviser only if so', async () => {
  const { unmount } = await renderWith(<StoryPage story={story()} />);
  expect(screen.getByText(/Last checked 31 December 2026/)).toBeVisible();
  expect(screen.queryByText(/Checked by an adviser/)).toBeNull();
  unmount();
  await renderWith(<StoryPage story={story({ adviserChecked: true })} />);
  expect(screen.getByText(/Checked by an adviser/)).toBeVisible();
});

test('a draft says it is a draft', async () => {
  await renderWith(<StoryPage story={story({ status: 'draft', lastChecked: null })} />);
  expect(screen.getByText('Draft. Not checked yet.')).toBeVisible();
});

test('a chosen step waits on Today and ticking it counts as a log', async () => {
  const { unmount } = await renderWith(<StoryPage story={story()} />, twoDebts());
  await tap('Pick a small step for today');
  await tap('Open a letter');
  expect(await screen.findByRole('status')).toHaveTextContent('Open a letter is waiting on Today.');
  unmount();
  await renderWith(<Home />, await loadData('real'));
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Open a letter' }));
  expect(await screen.findByRole('dialog', { name: 'Small step done.' })).toBeVisible();
  expect((await loadData('real')).logs).toMatchObject([{ kind: 'step', on: '2026-12-24' }]);
  await tap('Undo');
  expect(await screen.findByRole('checkbox', { name: 'Open a letter' })).not.toBeChecked();
});

test('someone with nothing added yet still sees their step', async () => {
  await renderWith(<Home />, chooseStep(emptyData(), 'letter', '2026-12-24'));
  expect(await screen.findByRole('checkbox', { name: 'Open a letter' })).toBeVisible();
});

test('an unticked step is gone the next day', async () => {
  await renderWith(<Home />, chooseStep(twoDebts(), 'letter', '2026-12-23'));
  await screen.findByRole('heading', { level: 1, name: 'December' });
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(document.body).not.toHaveTextContent('Open a letter');
});

test('a step that cannot be saved says so', async () => {
  await renderWith(<StoryPage story={story()} />, twoDebts());
  await tap('Pick a small step for today');
  blockSaving();
  await tap('Read a statement');
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not save.');
});
