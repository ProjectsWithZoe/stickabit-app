import { clearedTotal, daysLogged, goalSaved, leftOver, owedTotal, staleDebts } from '@/domain/totals';
import { appDataSchema } from '@/domain/types';
import { sampleData } from './sample';

test('sample data shows the figures in the design', () => {
  const d = sampleData('2026-12-24');
  expect(clearedTotal(d)).toBe(270000);
  expect(owedTotal(d)).toBe(570000);
  expect(daysLogged(d, '2026-12-24')).toBe(18);
  expect(goalSaved(d, 'rainy')).toBe(64000);
  expect(leftOver(d)).toBe(20000);
});

test.each(['2026-12-01', '2026-12-02', '2026-12-31', '2027-02-10'])('on %s the figures hold and nothing is in the future', (today) => {
  const d = sampleData(today);
  expect(clearedTotal(d)).toBe(270000);
  expect(goalSaved(d, 'rainy')).toBe(64000);
  expect(d.logs.every((l) => l.on < today)).toBe(true);
  expect(staleDebts(d, today)).toEqual([]);
  expect(d.logs).toHaveLength(18);
  expect(appDataSchema.safeParse(d).success).toBe(true);
});
