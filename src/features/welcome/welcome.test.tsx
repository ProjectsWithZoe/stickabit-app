import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadData } from '@/data/store';
import { clearedTotal } from '@/domain/totals';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { Home } from './Home';
import { SampleBanner } from './SampleBanner';

beforeEach(() => setToday(2026, 12, 24));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const openDebtForm = async () => {
  await renderWith(<Home />);
  await userEvent.click(await screen.findByRole('button', { name: 'Add a debt or savings goal' }));
  await userEvent.click(screen.getByRole('button', { name: 'A debt' }));
};
const type = (label: RegExp, text: string) => userEvent.type(screen.getByLabelText(label), text);
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

test('a new visitor sees two ways to start', async () => {
  await renderWith(<Home />);
  expect(await screen.findByRole('button', { name: 'Add a debt or savings goal' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Try with sample data' })).toBeVisible();
});

test('a debt needs a name and what is owed now', async () => {
  await openDebtForm();
  await save();
  expect(screen.getByText('Give it a name you will recognise.')).toBeVisible();
  expect(screen.getByText('Type an amount.')).toBeVisible();
  expect(screen.getByLabelText(/name/i)).toHaveFocus();
  expect((await loadData('real')).debts).toHaveLength(0);
});

test('without an earlier amount, progress starts from today', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '900');
  await save();
  await waitFor(async () => expect((await loadData('real')).debts[0]).toMatchObject({ name: 'Credit card', owedPence: 90000, startPence: 90000 }));
});

test('an earlier amount counts what was already paid', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '900');
  await type(/when you started/i, '£2,400');
  await save();
  await waitFor(async () => expect(clearedTotal(await loadData('real'))).toBe(150000));
});

test('an earlier amount below today’s is accepted without a warning', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '900');
  await type(/when you started/i, '800');
  await save();
  await waitFor(async () => expect(clearedTotal(await loadData('real'))).toBe(-10000));
});

test('an amount that makes no sense is explained', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '50p');
  await save();
  expect(screen.getByText('Type an amount in pounds, like 50 or 12.50.')).toBeVisible();
  expect(screen.getByLabelText(/owe now/i)).toHaveAttribute('aria-invalid', 'true');
});

test('a savings goal can be the first thing added', async () => {
  await renderWith(<Home />);
  await userEvent.click(await screen.findByRole('button', { name: 'Add a debt or savings goal' }));
  await userEvent.click(screen.getByRole('button', { name: 'A savings goal' }));
  await type(/name/i, 'Rainy day');
  await type(/aiming for/i, '1000');
  await save();
  await waitFor(async () => expect((await loadData('real')).goals[0]).toMatchObject({ targetPence: 100000, startSavedPence: 0 }));
});

test('after saving, Today opens and says where the data lives', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '900');
  await save();
  expect(await screen.findByRole('heading', { level: 1, name: 'December' })).toBeVisible();
  expect(screen.getByText('Saved on this device only. Add this app to your home screen to find it again.')).toBeVisible();
});

test('a failed save keeps what was typed', async () => {
  await openDebtForm();
  await type(/name/i, 'Credit card');
  await type(/owe now/i, '900');
  blockSaving();
  await save();
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not save. Your browser may be blocking storage.');
  expect(screen.getByLabelText(/name/i)).toHaveValue('Credit card');
});

test('sample data can be tried and left', async () => {
  await renderWith(<><SampleBanner /><Home /></>);
  await userEvent.click(await screen.findByRole('button', { name: 'Try with sample data' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Leave sample data' }));
  expect(await screen.findByRole('button', { name: 'Try with sample data' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Leave sample data' })).toBeNull();
});
