import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadData } from '@/data/store';
import { oneDebt, twoDebts } from '@/domain/fixtures';
import { debtBalance, goalSaved } from '@/domain/totals';
import type { AppData, Log } from '@/domain/types';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { Home } from '../welcome/Home';

beforeEach(() => setToday(2026, 12, 24));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const show = async (data: AppData = twoDebts()) => {
  await renderWith(<Home />, data);
  await screen.findByRole('heading', { level: 1, name: 'December' });
};
const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const saved = () => loadData('real');
const hard = (id: string, on: string): Log => ({ id, kind: 'hard', on, at: 1 });
const pay = async (debt: string, amount: string) => {
  await tap('Paid some debt');
  await userEvent.click(screen.getByRole('radio', { name: new RegExp(debt) }));
  await userEvent.type(screen.getByLabelText(/how much/i), amount);
  await tap('Save');
};

test('the sheet shows stickers, today and plain numbers', async () => {
  await show({ ...twoDebts(), logs: [hard('a', '2026-12-03'), { id: 'b', kind: 'skip', on: '2026-12-05', at: 1 }] });
  expect(screen.getByRole('button', { name: '3 December, just a hard day' })).toBeVisible();
  expect(screen.getByRole('button', { name: '5 December, skipped a spend' })).toBeVisible();
  expect(screen.getByRole('button', { name: '24 December, today' })).toBeVisible();
  expect(screen.getByRole('button', { name: '4 December' })).toHaveTextContent('4');
  expect(screen.getByText('2 days logged')).toBeVisible();
  expect(document.body).not.toHaveTextContent(/miss|streak|gap/i);
});

test('early in the month, sample data opens on last month and moves on after a log', async () => {
  setToday(2027, 1, 1);
  await renderWith(<Home />);
  await userEvent.click(await screen.findByRole('button', { name: 'Try with sample data' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'December' })).toBeVisible();
  expect(screen.getByText('18 days logged')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Skipped a spend' }));
  await screen.findByRole('dialog');
  await tap('Stick it on the sheet');
  expect(screen.getByRole('button', { name: '1 January, today, skipped a spend' })).toBeVisible();
});

test('future days are not buttons', async () => {
  await show();
  expect(screen.queryByRole('button', { name: /^25 December/ })).toBeNull();
  expect(screen.getByText('25')).toBeVisible();
});

test.each([['Skipped a spend', 'skip'], ['Just a hard day', 'hard']])('%s logs in one tap', async (name, kind) => {
  await show();
  await tap(name);
  await screen.findByRole('dialog');
  expect((await saved()).logs).toMatchObject([{ kind, on: '2026-12-24' }]);
});

test('quick taps log once, however they fall', { repeats: 5 }, async () => {
  await show();
  const button = screen.getByRole('button', { name: 'Skipped a spend' });
  for (let i = 0; i < 40; i++) {
    button.click();
    await new Promise((done) => setImmediate(done));
  }
  await screen.findByRole('dialog');
  expect((await saved()).logs).toHaveLength(1);
});

test('a hard day is met kindly, with help close by', async () => {
  await show();
  await tap('Just a hard day');
  const dialog = await screen.findByRole('dialog', { name: 'Hard days count too.' });
  expect(within(dialog).getByRole('link', { name: 'Talk to someone, free' })).toHaveAttribute('href', '/help');
  expect(within(dialog).getByRole('link', { name: 'Help' })).toBeVisible();
});

test('a payment asks which debt and how much, then moves the balance', async () => {
  await show();
  await pay('Credit card', '50');
  expect(await screen.findByRole('dialog', { name: '£50 paid.' })).toHaveTextContent('Credit card is down to £850.');
  await tap('Stick it on the sheet');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByText('£2,750')).toBeVisible();
});

test('undo takes the log away and puts the totals back', async () => {
  await show();
  await pay('Credit card', '50');
  await screen.findByRole('dialog', { name: '£50 paid.' });
  await tap('Undo');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(screen.getByText('£2,700')).toBeVisible();
  expect((await saved()).logs).toEqual([]);
});

test('a payment above the balance is checked first', async () => {
  await show();
  await pay('Credit card', '950');
  expect(screen.getByText('That is more than you owe on this debt. Save it anyway?')).toBeVisible();
  expect((await saved()).logs).toEqual([]);
  await tap('Save it anyway');
  await screen.findByRole('dialog', { name: '£950 paid.' });
  expect(debtBalance(await saved(), 'card')).toBe(0);
});

test('a payment needs an amount above zero', async () => {
  await show();
  await pay('Credit card', '0');
  expect(screen.getByText('Type an amount above £0.')).toBeVisible();
});

test('saving asks how much and fills the goal', async () => {
  await show();
  await tap('Saved something');
  await userEvent.type(screen.getByLabelText(/how much/i), '25');
  await tap('Save');
  expect(await screen.findByRole('dialog', { name: '£25 saved.' })).toHaveTextContent('Rainy day now has £665.');
  expect(goalSaved(await saved(), 'rainy')).toBe(66500);
});

test('with no goals, saving offers to add one', async () => {
  await show(oneDebt(1000, 1000));
  await tap('Saved something');
  await tap('Add a savings goal');
  expect(screen.getByLabelText(/aiming for/i)).toBeVisible();
});

test('with goals and no debts, the debt parts are hidden', async () => {
  await show({ ...twoDebts(), debts: [] });
  expect(screen.queryByRole('button', { name: 'Paid some debt' })).toBeNull();
  expect(screen.queryByText(/cleared/)).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Your debts' })).toBeNull();
});

test('today points at the next near mark', async () => {
  await show();
  expect(screen.getByText('cleared. £300 more makes £3,000')).toBeVisible();
  expect(screen.getByText('£5,700 to go')).toBeVisible();
});

test('owing more than at the start is said plainly', async () => {
  await show(oneDebt(100000, 105000));
  expect(screen.getByText('You owe £50 more than when you started. Balances move, and you can update yours any time.')).toBeVisible();
});

test('a cleared debt stays, marked as cleared', async () => {
  await show(oneDebt(100000, 0));
  expect(screen.getByRole('button', { name: /Card.*Cleared/ })).toBeVisible();
});

test('an earlier day can be added to and fixed', async () => {
  await show();
  await tap('3 December');
  await userEvent.click(within(screen.getByRole('dialog', { name: '3 December' })).getByRole('button', { name: 'Skipped a spend' }));
  await screen.findByRole('dialog', { name: 'Spend skipped.' });
  await tap('Stick it on the sheet');
  await tap('3 December, skipped a spend');
  await tap('Remove skipped a spend');
  await waitFor(async () => expect((await saved()).logs).toEqual([]));
  await tap('Undo');
  await waitFor(async () => expect((await saved()).logs).toMatchObject([{ kind: 'skip', on: '2026-12-03' }]));
});

test('last month can be opened and fixed', async () => {
  await show();
  await tap('See November');
  await tap('30 November');
  expect(screen.getByRole('dialog', { name: '30 November' })).toBeVisible();
});

test('a payment from before the last balance says the balance stays', async () => {
  await show(oneDebt(100000, 90000));
  await tap('See November');
  await tap('30 November');
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Paid some debt' }));
  await userEvent.type(screen.getByLabelText(/how much/i), '20');
  await tap('Save');
  expect(await screen.findByRole('dialog', { name: '£20 paid.' })).toHaveTextContent('This was before your last balance for Card, so that stays at £900.');
});

test('a debt’s balance can be matched to a statement', async () => {
  await show();
  await tap(/^Credit card/);
  await tap('Update balance');
  await userEvent.type(screen.getByLabelText(/statement/i), '935');
  await tap('Save');
  await waitFor(async () => expect(debtBalance(await saved(), 'card')).toBe(93500));
});

test('a debt can be renamed', async () => {
  await show();
  await tap(/^Credit card/);
  await tap('Edit');
  await userEvent.clear(screen.getByLabelText(/^name/i));
  await userEvent.type(screen.getByLabelText(/^name/i), 'Blue card');
  await tap('Save');
  await waitFor(async () => expect((await saved()).debts[0]).toMatchObject({ name: 'Blue card', startPence: 240000, owedPence: 90000 }));
});

test('removing a debt asks first and can be undone', async () => {
  await show();
  await tap(/^Credit card/);
  await tap('Remove');
  expect((await saved()).debts[0]!.removed).toBe(false);
  await tap('Yes, remove it');
  expect(await screen.findByText('Credit card is removed.')).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Credit card/ })).toBeNull();
  await tap('Undo');
  expect(await screen.findByRole('button', { name: /^Credit card/ })).toBeVisible();
});

test('a balance older than 30 days is asked about gently', async () => {
  const data = twoDebts();
  data.debts[0]!.createdOn = '2026-11-20';
  await show(data);
  expect(screen.getAllByText('Does this still match your statement?')).toHaveLength(1);
  await tap('Update balance');
  expect(screen.getByLabelText(/statement/i)).toBeVisible();
});

test('a log after midnight lands on the new day', async () => {
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
  await show();
  vi.setSystemTime(new Date(2027, 0, 1, 0, 2));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await screen.findByRole('heading', { level: 1, name: 'January' });
  await tap('Just a hard day');
  await screen.findByRole('dialog');
  expect((await saved()).logs[0]!.on).toBe('2027-01-01');
});

test('a failed save shows no sticker and says so', async () => {
  await show();
  blockSaving();
  await tap('Just a hard day');
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not save. Your browser may be blocking storage.');
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('a payment without a debt chosen says so and moves there', async () => {
  await show();
  await tap('Paid some debt');
  await tap('Save');
  expect(screen.getByText('Choose a debt.')).toBeVisible();
  expect(screen.getByRole('radio', { name: /Credit card/ })).toHaveFocus();
});
