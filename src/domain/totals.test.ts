import * as act from './actions';
import { oneDebt, twoDebts } from './fixtures';
import * as t from './totals';
import { paymentCounts } from './totals';
import { emptyData } from './types';

const today = '2026-12-24';

test('cleared adds up across debts', () => expect(t.clearedTotal(twoDebts())).toBe(270000));
test('what is left adds up across debts', () => expect(t.owedTotal(twoDebts())).toBe(570000));

test('several logs in a day count once and show the latest sticker', () => {
  let d = act.addLog(emptyData(), { kind: 'skip', on: today, at: 2 }, today);
  d = act.addLog(d, { kind: 'hard', on: today, at: 1 }, today);
  expect(t.daysLogged(d, today)).toBe(1);
  expect(t.stickerFor(d, today)).toBe('skip');
  expect(t.stickerFor(d, '2026-12-23')).toBeNull();
});

test('last month does not count in this one', () => {
  const d = act.addLog(emptyData(), { kind: 'hard', on: '2026-12-31', at: 1 }, '2026-12-31');
  expect(t.daysLogged(d, '2027-01-01')).toBe(0);
});

test('a removed debt leaves the totals but keeps its days', () => {
  let d = act.addLog(twoDebts(), { kind: 'pay', debtId: 'card', pence: 5000, on: today, at: 5 }, today);
  d = act.removeDebt(d, 'card');
  expect(t.clearedTotal(d)).toBe(120000);
  expect(t.daysLogged(d, today)).toBe(1);
  expect(t.clearedTotal(act.restoreDebt(d, 'card'))).toBe(275000);
});

test('a cleared debt still counts', () => {
  const d = act.addLog(twoDebts(), { kind: 'pay', debtId: 'card', pence: 90000, on: today, at: 5 }, today);
  expect(t.debtBalance(d, 'card')).toBe(0);
  expect(t.clearedTotal(d)).toBe(360000);
});

test('the next mark is the near one', () => expect(t.nextMark(twoDebts())).toEqual({ target: 300000, toGo: 30000 }));

test.each([[199900, 10000], [999900, 50000], [1000000, 100000]])('starting at %i pence, marks are %i apart', (start, step) => {
  expect(t.nextMark(oneDebt(start, start))).toEqual({ target: step, toGo: step });
});
test('landing on a mark aims at the next one', () => expect(t.nextMark(oneDebt(840000, 540000))).toEqual({ target: 350000, toGo: 50000 }));
test('the last mark is clearing everything', () => expect(t.nextMark(oneDebt(105000, 2000))).toEqual({ target: 105000, toGo: 2000 }));
test.each([['no debts', emptyData()], ['all cleared', oneDebt(100000, 0)], ['owing more than at the start', oneDebt(100000, 105000)]])('%s has no mark', (_, d) => {
  expect(t.nextMark(d)).toBeNull();
});

test('left over can go below zero', () => {
  const d = act.setPlan(emptyData(), { incomePence: 100000, lines: [{ id: 'a', group: 'living', label: 'Rent', pence: 110000 }] });
  expect(t.leftOver(d)).toBe(-10000);
});

test('a debt asks for a check 30 days after its last update', () => {
  const d = act.updateBalance(oneDebt(100000, 90000), { debtId: 'd', pence: 90000, on: '2026-12-01', at: 2 });
  expect(t.staleDebts(d, '2026-12-30')).toHaveLength(0);
  expect(t.staleDebts(d, '2026-12-31')).toHaveLength(1);
});
test('a cleared debt is never asked about', () => expect(t.staleDebts(oneDebt(100000, 0), '2027-06-01')).toHaveLength(0));

test('a payment only counts when it is after the last known balance', () => {
  const data = twoDebts();
  expect(paymentCounts(data, { debtId: 'card', on: '2026-12-24', at: 5 })).toBe(true);
  expect(paymentCounts(data, { debtId: 'card', on: '2026-11-30', at: 5 })).toBe(false);
});

test('a new balance wins even if an older one was saved with the clock ahead', () => {
  let data = act.updateBalance(twoDebts(), { debtId: 'card', pence: 500000, on: '2062-01-01', at: 9 });
  data = act.updateBalance(data, { debtId: 'card', pence: 400000, on: '2026-12-24', at: 5 });
  expect(t.debtBalance(data, 'card')).toBe(400000);
  data = act.addLog(data, { kind: 'pay', debtId: 'card', pence: 10000, on: '2026-12-24', at: 6 }, '2026-12-24');
  expect(t.debtBalance(data, 'card')).toBe(390000);
});

test('a removed debt or goal leaves the plan, and comes back with it', () => {
  const plan = { incomePence: 100000, lines: [{ id: 'card', group: 'debt' as const, label: 'Credit card', pence: 12000 }, { id: 'rainy', group: 'saving' as const, label: 'Rainy day', pence: 5000 }] };
  const data = act.setPlan(twoDebts(), plan);
  expect(t.leftOver(data)).toBe(83000);
  const without = act.removeGoal(act.removeDebt(data, 'card'), 'rainy');
  expect(t.leftOver(without)).toBe(100000);
  expect(t.planLines(without)).toEqual([]);
  expect(t.leftOver(act.restoreDebt(without, 'card'))).toBe(88000);
});
