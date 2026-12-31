import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeBackup } from '@/data/backup';
import { loadData } from '@/data/store';
import { addLog } from '@/domain/actions';
import { oneDebt, twoDebts } from '@/domain/fixtures';
import { emptyData } from '@/domain/types';
import { blockSaving, renderWith, setToday } from '../../../test/render';
import { Home } from '../welcome/Home';
import { Settings } from './Settings';

let downloaded: Blob | undefined;
let fileName = '';
beforeEach(() => {
  setToday(2026, 12, 24);
  localStorage.clear();
  downloaded = undefined;
  URL.createObjectURL = vi.fn((b: Blob) => { downloaded = b; return 'blob:x'; }) as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { fileName = this.download; });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const upload = async (text: string | Blob, name = 'backup.json') => userEvent.upload(await screen.findByLabelText('Choose a backup file'), new File([text], name, { type: 'application/json' }));

test('saving a backup first says who can read it', async () => {
  await renderWith(<Settings />, twoDebts());
  await userEvent.click(await screen.findByRole('button', { name: 'Save a backup' }));
  expect(screen.getByText(/Anyone who opens this file can read it\./)).toBeVisible();
  expect(downloaded).toBeUndefined();
  await tap('Save the file');
  await waitFor(() => expect(downloaded).toBeDefined());
  expect(fileName).toBe('stickabit-backup-2026-12-24.json');
  expect(JSON.parse(await downloaded!.text())).toMatchObject({ version: 1, debts: [{ name: 'Credit card' }, { name: 'Loan' }] });
  expect((await loadData('real')).lastBackupOn).toBe('2026-12-24');
});

test('restoring asks first, then replaces everything', async () => {
  await renderWith(<Settings />, twoDebts());
  await upload(makeBackup(oneDebt(5000, 4000)));
  expect(await screen.findByRole('dialog', { name: 'Replace what is here?' })).toHaveTextContent('1 debt, 0 savings goals and 0 logs');
  expect((await loadData('real')).debts).toHaveLength(2);
  await tap('Yes, replace it');
  await waitFor(async () => expect((await loadData('real')).debts).toHaveLength(1));
  expect(await screen.findByRole('status')).toHaveTextContent('Your backup is restored.');
});

test('a backup file saved under the first app name still restores', async () => {
  await renderWith(<Settings />, twoDebts());
  await upload(makeBackup(oneDebt(5000, 4000)), 'sticker-sheet-backup-2026-12-20.json');
  await userEvent.click(await screen.findByRole('button', { name: 'Yes, replace it' }));
  await waitFor(async () => expect((await loadData('real')).debts).toHaveLength(1));
});

test('a damaged file changes nothing', async () => {
  await renderWith(<Settings />, twoDebts());
  await upload('{"version":1,"debts":[');
  expect(await screen.findByRole('alert')).toHaveTextContent('That file could not be read, so nothing has changed.');
  expect((await loadData('real')).debts).toHaveLength(2);
});

test('deleting everything asks first', async () => {
  await renderWith(<Settings />, twoDebts());
  await userEvent.click(await screen.findByRole('button', { name: 'Delete everything' }));
  expect((await loadData('real')).debts).toHaveLength(2);
  await tap('Yes, delete everything');
  await waitFor(async () => expect(await loadData('real')).toEqual(emptyData()));
});

test('a failed delete says so', async () => {
  await renderWith(<Settings />, twoDebts());
  await userEvent.click(await screen.findByRole('button', { name: 'Delete everything' }));
  blockSaving();
  await tap('Yes, delete everything');
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not save.');
});

test('Today suggests a backup after a week, and can be told not today', async () => {
  const data = addLog(twoDebts(), { kind: 'hard', on: '2026-12-10', at: 1 }, '2026-12-24');
  await renderWith(<Home />, data);
  expect(await screen.findByRole('link', { name: 'Save a backup' })).toHaveAttribute('href', '/settings');
  await tap('Not today');
  expect(screen.queryByRole('link', { name: 'Save a backup' })).toBeNull();
  vi.setSystemTime(new Date(2026, 11, 25, 9));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(await screen.findByRole('link', { name: 'Save a backup' })).toBeVisible();
});
