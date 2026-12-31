import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sampleData } from '@/data/sample';
import { loadData } from '@/data/store';
import { twoDebts } from '@/domain/fixtures';
import { goalSaved, owedTotal } from '@/domain/totals';
import { emptyData, type AppData } from '@/domain/types';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { PlanScreen } from './PlanScreen';

beforeEach(() => setToday(2026, 12, 24));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const planned = () => sampleData('2026-12-24');
const show = async (data: AppData) => {
  await renderWith(<PlanScreen />, data);
  await screen.findByText(/This tab is optional/);
};
const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const fill = async (label: string | RegExp, text: string) => {
  const box = screen.getByLabelText(label);
  await userEvent.clear(box);
  await userEvent.type(box, text);
};
const saved = () => loadData('real');

test('shows what is left over and where the rest goes', async () => {
  await show(planned());
  expect(screen.getByRole('region', { name: 'This month' })).toHaveTextContent('£200 left over');
  expect(screen.getByText('£2,150 comes in. Here’s where it goes.')).toBeVisible();
  expect(screen.getByText('£1,480')).toBeVisible();
  expect(screen.getByText('£320')).toBeVisible();
  expect(screen.getByText('£150')).toBeVisible();
});

test('when more goes out than comes in it says so and suggests nothing', async () => {
  const data = planned();
  data.plan!.incomePence = 185000;
  await show(data);
  expect(screen.getByRole('region', { name: 'This month' })).toHaveTextContent('£100 more goes out than comes in');
  expect(document.body).not.toHaveTextContent(/cut|should|try to|spend less|warning/i);
});

test('a plan can be made from nothing and changes no balance', async () => {
  await show(twoDebts());
  await tap('Add my numbers');
  await fill('What comes in each month?', '2150');
  await fill('Amount for Rent', '780');
  await fill('Credit card', '120');
  await fill('Rainy day', '100');
  await tap('Save');
  await waitFor(async () => expect((await saved()).plan).toMatchObject({ incomePence: 215000, lines: [
    { group: 'living', label: 'Rent', pence: 78000 },
    { group: 'debt', id: 'card', pence: 12000 },
    { group: 'saving', id: 'rainy', pence: 10000 },
  ] }));
  expect(owedTotal(await saved())).toBe(570000);
  expect(goalSaved(await saved(), 'rainy')).toBe(64000);
});

test('another cost can be added, and needs a name', async () => {
  await show(planned());
  await tap('Change my numbers');
  await tap('Add another cost');
  await fill('Amount for cost 5', '40');
  await tap('Save');
  expect(screen.getByText('Give this cost a name.')).toBeVisible();
  await fill('Cost 5', 'Phone');
  await tap('Save');
  await waitFor(async () => expect((await saved()).plan!.lines).toContainEqual(expect.objectContaining({ group: 'living', label: 'Phone', pence: 4000 })));
});

test('a failed save keeps the typed numbers', async () => {
  await show(planned());
  await tap('Change my numbers');
  await fill('Amount for Rent', '800');
  blockSaving();
  await tap('Save');
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not save.');
  expect(screen.getByLabelText('Amount for Rent')).toHaveValue('800');
});

test('goals show how full they are', async () => {
  await show(planned());
  expect(screen.getByText('£640 of £1,000')).toBeVisible();
});

test('money can be taken out without blame, and undone', async () => {
  await show(twoDebts());
  await tap(/^Rainy day/);
  await tap('Take money out');
  await fill('How much did you take out?', '50');
  await tap('Save');
  const note = await screen.findByRole('status');
  expect(note).toHaveTextContent('£50 taken out. Rainy day has £590.');
  expect(document.body).not.toHaveTextContent(/sorry|shame|oh no|setback|lost|careful/i);
  expect((await saved()).logs).toEqual([]);
  expect(goalSaved(await saved(), 'rainy')).toBe(59000);
  await userEvent.click(within(note).getByRole('button', { name: 'Undo' }));
  await waitFor(async () => expect(goalSaved(await saved(), 'rainy')).toBe(64000));
});

test('taking out more than is there is explained', async () => {
  await show(twoDebts());
  await tap(/^Rainy day/);
  await tap('Take money out');
  await fill('How much did you take out?', '700');
  await tap('Save');
  expect(screen.getByText('There is £640 in here.')).toBeVisible();
});

test('a goal can be removed and put back', async () => {
  await show(twoDebts());
  await tap(/^Rainy day/);
  await tap('Remove');
  await tap('Yes, remove it');
  expect(await screen.findByRole('status')).toHaveTextContent('Rainy day is removed.');
  await tap('Undo');
  expect(await screen.findByRole('button', { name: /^Rainy day/ })).toBeVisible();
});

test('with nothing added yet, a goal or a plan can start here', async () => {
  await show(emptyData());
  await tap('Add a savings goal');
  expect(screen.getByLabelText(/aiming for/i)).toBeVisible();
});
