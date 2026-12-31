import { addLog } from '@/domain/actions';
import { emptyData, type AppData } from '@/domain/types';
import { backupDue, makeBackup, readBackup } from './backup';
import { plannedData } from '@/domain/fixtures';

const data = plannedData('2026-12-24');
const logged = (on: string, lastBackupOn: string | null): AppData => ({ ...addLog(emptyData(), { kind: 'hard', on, at: 1 }, on), lastBackupOn });

test('a backup restores to the same data', async () => {
  expect(readBackup(await makeBackup(data).text())).toEqual({ ok: true, data });
});

test.each([
  ['cut short', JSON.stringify(data).slice(0, 200)],
  ['not JSON', 'hello'],
  ['another kind of file', '{"a":1}'],
  ['from a newer version', JSON.stringify({ ...data, version: 2 })],
])('a file that is %s is refused', (_, text) => expect(readBackup(text)).toEqual({ ok: false }));

test.each([
  ['nothing logged yet', emptyData(), false],
  ['6 days after the first log', logged('2026-12-18', null), false],
  ['7 days after the first log', logged('2026-12-17', null), true],
  ['29 days after a backup', logged('2026-01-01', '2026-11-25'), false],
  ['30 days after a backup', logged('2026-01-01', '2026-11-24'), true],
])('%s, a backup is suggested: %s', (_, d, due) => expect(backupDue(d, '2026-12-24')).toBe(due));

const card = { id: 'card', name: 'Card', startPence: 100, owedPence: 100, createdOn: '2026-12-01', createdAt: 1, removed: false };
test.each<[string, Partial<AppData>]>([
  ['an impossible date', { logs: [{ id: 'a', kind: 'hard', on: '2026-99-99', at: 1 }] }],
  ['the same debt twice', { debts: [card, card] }],
  ['a payment to no debt', { logs: [{ id: 'a', kind: 'pay', pence: 5, on: '2026-12-02', at: 1 }] }],
  ['a payment with no amount', { debts: [card], logs: [{ id: 'a', kind: 'pay', debtId: 'card', on: '2026-12-02', at: 1 }] }],
  ['a payment to a debt that is not there', { logs: [{ id: 'a', kind: 'pay', debtId: 'x', pence: 5, on: '2026-12-02', at: 1 }] }],
  ['a balance for a debt that is not there', { updates: [{ id: 'a', debtId: 'x', pence: 5, on: '2026-12-02', at: 1 }] }],
  ['money taken from a goal that is not there', { withdrawals: [{ id: 'a', goalId: 'x', pence: 5, on: '2026-12-02', at: 1 }] }],
])('a file with %s is refused', (_, patch) => expect(readBackup(JSON.stringify({ ...emptyData(), ...patch }))).toEqual({ ok: false }));
