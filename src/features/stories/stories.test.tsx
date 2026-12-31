import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Story } from '@/content/schema';
import { loadData } from '@/data/store';
import { chooseStep } from '@/domain/actions';
import { twoDebts } from '@/domain/fixtures';
import { emptyData } from '@/domain/types';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { Home } from '../welcome/Home';
import { StoryList } from './StoryList';
import { StoryPage } from './StoryPage';

beforeEach(() => setToday(2026, 12, 24));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const story = (patch: Partial<Story> = {}): Story => ({
  slug: 'one', order: 1, status: 'ready', question: 'One?', topics: ['saving'], situation: 'Example: one.',
  options: [{ name: 'Alpha', good: 'Quick.', but: 'Costly.' }, { name: 'Beta', good: 'Cheap.', but: 'Slow.' }],
  ask: ['Why?'], support: [], sources: [{ title: 'MoneyHelper', url: 'https://www.moneyhelper.org.uk/' }], lastChecked: '2026-12-31', adviserChecked: false, ...patch,
});
const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

test('filters keep the order', async () => {
  await renderWith(<StoryList stories={[story(), story({ slug: 'b', question: 'Two?', topics: ['stuck'] }), story({ slug: 'c', question: 'Three?', topics: ['stuck', 'saving'] })]} />);
  await tap('Saving');
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['One?', 'Three?']);
  expect(screen.getByRole('button', { name: 'Saving' })).toHaveAttribute('aria-pressed', 'true');
  await tap('All');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);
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
