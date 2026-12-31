import { addDays, dayKey, daysBetween, monthGrid, showDay } from './days';

test('midnight starts a new day on the device clock', () => {
  expect(dayKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  expect(dayKey(new Date(2027, 0, 1, 0, 0))).toBe('2027-01-01');
});
test('a leap February has 29 days', () => {
  const grid = monthGrid('2028-02-10');
  expect(grid).toHaveLength(29);
  expect(grid[0]).toBe('2028-02-01');
  expect(grid[28]).toBe('2028-02-29');
});
test('days between ignores clock changes', () => {
  expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
});
test('adding days crosses the year', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
test('a day reads in words', () => expect(showDay('2026-12-05')).toBe('5 December'));
