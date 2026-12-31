import { openDB } from 'idb';
import { addLog, addDebt } from '@/domain/actions';
import { emptyData } from '@/domain/types';
import { changeData, clearData, loadData, replaceData, SampleGoneError, SaveError } from './store';

const today = '2026-12-24';
const hardDay = (id: string) => (d: ReturnType<typeof emptyData>) => addLog(d, { id, kind: 'hard', on: today, at: 1 }, today);

beforeEach(async () => { await clearData('real'); await clearData('sample'); });

test('a new visitor has empty data', async () => expect(await loadData('real')).toEqual(emptyData()));

test('a change is there when data is loaded again', async () => {
  await changeData('real', hardDay('a'));
  expect((await loadData('real')).logs).toHaveLength(1);
});

test('changes made at the same moment are all kept', async () => {
  await Promise.all([changeData('real', hardDay('a')), changeData('real', hardDay('b')), changeData('real', hardDay('c'))]);
  expect((await loadData('real')).logs.map((l) => l.id).sort()).toEqual(['a', 'b', 'c']);
});

test('a failed write says so and keeps the old data', async () => {
  await changeData('real', hardDay('a'));
  const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  await expect(changeData('real', hardDay('b'))).rejects.toBeInstanceOf(SaveError);
  put.mockRestore();
  expect((await loadData('real')).logs.map((l) => l.id)).toEqual(['a']);
});

test('sample and real data never mix', async () => {
  await replaceData('sample', emptyData());
  await changeData('sample', (d) => addDebt(d, { name: 'Pretend', startPence: 1, owedPence: 1, createdOn: today, createdAt: 1 }));
  expect((await loadData('real')).debts).toEqual([]);
});

test('replacing swaps everything', async () => {
  await changeData('real', hardDay('a'));
  await replaceData('real', emptyData());
  expect((await loadData('real')).logs).toEqual([]);
});

test('sample data that has been cleared is gone, not empty', async () => {
  await expect(loadData('sample')).rejects.toBeInstanceOf(SampleGoneError);
  await expect(changeData('sample', hardDay('a'))).rejects.toMatchObject({ cause: expect.any(SampleGoneError) });
});

test('data saved under the first app name still loads', async () => {
  const db = await openDB('sticker-sheet', 1);
  await db.put('records', hardDay('old')(emptyData()), 'real');
  db.close();
  expect((await loadData('real')).logs.map((l) => l.id)).toEqual(['old']);
});
