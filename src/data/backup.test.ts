import { addLog } from '@/domain/actions';
import { emptyData, type AppData } from '@/domain/types';
import { backupDue, makeBackup, readBackup } from './backup';
import { sampleData } from './sample';

const data = sampleData('2026-12-24');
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
