import { useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { addLog } from '@/domain/actions';
import { emptyData } from '@/domain/types';
import { changeData, clearData, loadData, replaceData } from './store';
import { AppDataProvider, useAppData, type AppDataValue } from './useAppData';

const latest: Record<string, AppDataValue> = {};
function Probe({ name }: { name: string }) {
  const value = useAppData();
  useEffect(() => { latest[name] = value; });
  return <p>{name} {value.status} {value.data.logs.length} {value.today} {value.space}</p>;
}
const open = (name = 'one') => render(<AppDataProvider><Probe name={name} /></AppDataProvider>);

beforeEach(async () => { sessionStorage.clear(); await clearData('real'); await clearData('sample'); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

test('a change shows on screen and reports success', async () => {
  open();
  await screen.findByText(/ready 0/);
  let ok;
  await act(async () => { ok = await latest.one!.change((d, now) => addLog(d, { kind: 'hard', on: now.today, at: now.at }, now.today)); });
  expect(ok).toBe(true);
  expect(screen.getByText(/ready 1/)).toBeVisible();
});

test('a failed save returns false and changes nothing on screen', async () => {
  open();
  await screen.findByText(/ready 0/);
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  let ok;
  await act(async () => { ok = await latest.one!.change((d, now) => addLog(d, { kind: 'hard', on: now.today, at: now.at }, now.today)); });
  expect(ok).toBe(false);
  expect(screen.getByText(/ready 0/)).toBeVisible();
});

test('a change in one tab reaches the other', async () => {
  open('one');
  open('two');
  await screen.findByText(/two ready 0/);
  await act(async () => { await latest.one!.change((d, now) => addLog(d, { kind: 'hard', on: now.today, at: now.at }, now.today)); });
  expect(await screen.findByText(/two ready 1/)).toBeVisible();
});

test('blocked storage is reported', async () => {
  vi.spyOn(indexedDB, 'open').mockImplementation(() => { throw new DOMException('no', 'SecurityError'); });
  open();
  expect(await screen.findByText(/unavailable/)).toBeVisible();
});

test('leaving sample data shows the real data again', async () => {
  await changeData('real', (d) => addLog(d, { kind: 'hard', on: '2026-01-01', at: 1 }, '2026-01-01'));
  open();
  await screen.findByText(/ready 1/);
  await act(async () => { await latest.one!.enterSample(); });
  expect(latest.one!.space).toBe('sample');
  expect(latest.one!.data.debts).toHaveLength(2);
  await act(async () => { await latest.one!.leaveSample(); });
  await waitFor(() => expect(screen.getByText(/ready 1 .* real/)).toBeVisible());
});

test('coming back after midnight moves to the new day', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 31, 23, 58) });
  await replaceData('real', emptyData());
  open();
  await screen.findByText(/2026-12-31/);
  vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(screen.getByText(/2027-01-01/)).toBeVisible();
});

test('when one tab leaves sample data, the other goes back to real data too', async () => {
  await changeData('real', (d) => addLog(d, { kind: 'hard', on: '2026-01-01', at: 1 }, '2026-01-01'));
  sessionStorage.setItem('space', 'sample');
  await replaceData('sample', emptyData());
  open('one');
  open('two');
  await screen.findByText(/one ready 0 .* sample/);
  await screen.findByText(/two ready 0 .* sample/);
  await act(async () => { await latest.one!.leaveSample(); });
  expect(await screen.findByText(/two ready 1 .* real/)).toBeVisible();
});

test('a tab that finds its sample data gone never saves into it', async () => {
  sessionStorage.setItem('space', 'sample');
  await replaceData('sample', emptyData());
  open();
  await screen.findByText(/ready 0 .* sample/);
  await clearData('sample');
  let ok;
  await act(async () => { ok = await latest.one!.change((d, now) => addLog(d, { kind: 'hard', on: now.today, at: now.at }, now.today)); });
  expect(ok).toBe(false);
  expect(await screen.findByText(/ready 0 .* real/)).toBeVisible();
});

test('a save that finishes after the screen closes still reports success', async () => {
  const { unmount } = open();
  await screen.findByText(/ready 0/);
  const saving = latest.one!.change((d, now) => addLog(d, { kind: 'hard', on: now.today, at: now.at }, now.today));
  unmount();
  expect(await saving).toBe(true);
  expect((await loadData('real')).logs).toHaveLength(1);
});

test('entering or leaving sample data can finish after the screen closes', async () => {
  const first = open();
  await screen.findByText(/ready 0/);
  const entering = latest.one!.enterSample();
  first.unmount();
  await expect(entering).resolves.toBe(true);

  const second = open();
  await screen.findByText(/ready .* sample/);
  const leaving = latest.one!.leaveSample();
  second.unmount();
  await expect(leaving).resolves.toBeUndefined();
});
