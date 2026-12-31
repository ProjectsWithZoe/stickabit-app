import { openDB } from 'idb';
import { addLog } from '@/domain/actions';
import { emptyData } from '@/domain/types';
import { changeData, clearData, loadData, replaceData, SaveError } from './store';

const today = '2026-12-24';
const hardDay = (id: string) => (d: ReturnType<typeof emptyData>) => addLog(d, { id, kind: 'hard', on: today, at: 1 }, today);

beforeEach(async () => { await clearData(); });

test('a new visitor has empty data', async () => expect(await loadData()).toEqual(emptyData()));

test('a change is there when data is loaded again', async () => {
  await changeData(hardDay('a'));
  expect((await loadData()).logs).toHaveLength(1);
});

test('changes made at the same moment are all kept', async () => {
  await Promise.all([changeData(hardDay('a')), changeData(hardDay('b')), changeData(hardDay('c'))]);
  expect((await loadData()).logs.map((l) => l.id).sort()).toEqual(['a', 'b', 'c']);
});

test('a failed write says so and keeps the old data', async () => {
  await changeData(hardDay('a'));
  const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  await expect(changeData(hardDay('b'))).rejects.toBeInstanceOf(SaveError);
  put.mockRestore();
  expect((await loadData()).logs.map((l) => l.id)).toEqual(['a']);
});

test('old sample data from an earlier version goes when everything is replaced', async () => {
  const db = await openDB('sticker-sheet', 1);
  await db.put('records', emptyData(), 'sample');
  db.close();
  await replaceData(emptyData());
  const again = await openDB('sticker-sheet', 1);
  expect(await again.get('records', 'sample')).toBeUndefined();
  again.close();
});

test('replacing swaps everything', async () => {
  await changeData(hardDay('a'));
  await replaceData(emptyData());
  expect((await loadData()).logs).toEqual([]);
});

test('data saved under the first app name still loads', async () => {
  const db = await openDB('sticker-sheet', 1);
  await db.put('records', hardDay('old')(emptyData()), 'real');
  db.close();
  expect((await loadData()).logs.map((l) => l.id)).toEqual(['old']);
});
