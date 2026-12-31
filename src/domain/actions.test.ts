import * as act from './actions';
import { twoDebts } from './fixtures';
import { debtBalance, goalSaved } from './totals';
import { emptyData } from './types';

const today = '2026-12-24';

test('a payment lowers the balance', () => {
  const d = act.addLog(twoDebts(), { kind: 'pay', debtId: 'card', pence: 12000, on: today, at: 5 }, today);
  expect(debtBalance(d, 'card')).toBe(78000);
});

test('a payment dated before the latest balance update leaves the balance alone', () => {
  const updated = act.updateBalance(twoDebts(), { debtId: 'card', pence: 80000, on: '2026-12-20', at: 2 });
  const late = act.addLog(updated, { kind: 'pay', debtId: 'card', pence: 5000, on: '2026-12-10', at: 3 }, today);
  expect(debtBalance(late, 'card')).toBe(80000);
  const newer = act.addLog(updated, { kind: 'pay', debtId: 'card', pence: 5000, on: '2026-12-21', at: 3 }, today);
  expect(debtBalance(newer, 'card')).toBe(75000);
});

test('a payment made later on the day of an update counts', () => {
  const updated = act.updateBalance(twoDebts(), { debtId: 'card', pence: 80000, on: today, at: 2 });
  expect(debtBalance(act.addLog(updated, { kind: 'pay', debtId: 'card', pence: 5000, on: today, at: 3 }, today), 'card')).toBe(75000);
});

test('future days are refused', () => {
  expect(() => act.addLog(emptyData(), { kind: 'hard', on: '2026-12-25', at: 1 }, today)).toThrow(act.FutureDayError);
  expect(() => act.withdraw(twoDebts(), { goalId: 'rainy', pence: 100, on: '2026-12-25', at: 1 }, today)).toThrow(act.FutureDayError);
});

test('undoing a payment restores the balance', () => {
  const before = twoDebts();
  const after = act.addLog(before, { id: 'x', kind: 'pay', debtId: 'card', pence: 12000, on: today, at: 5 }, today);
  expect(act.removeLog(after, 'x')).toEqual(before);
});

test('saving and taking money out move a goal', () => {
  const saved = act.addLog(twoDebts(), { kind: 'save', goalId: 'rainy', pence: 2000, on: today, at: 5 }, today);
  expect(goalSaved(saved, 'rainy')).toBe(66000);
  expect(goalSaved(act.withdraw(saved, { goalId: 'rainy', pence: 6000, on: today, at: 6 }, today), 'rainy')).toBe(60000);
});

test('ticking a step logs it, and undoing unticks it', () => {
  const chosen = act.chooseStep(emptyData(), 'read-statement', today);
  const ticked = act.tickStep(chosen, { id: 's', on: today, at: 5 });
  expect(ticked.step).toEqual({ id: 'read-statement', on: today, done: true });
  expect(ticked.logs).toEqual([{ id: 's', kind: 'step', on: today, at: 5 }]);
  expect(act.removeLog(ticked, 's')).toEqual(chosen);
});

test('ticking twice logs once', () => {
  const ticked = act.tickStep(act.chooseStep(emptyData(), 'read-statement', today), { on: today, at: 5 });
  expect(act.tickStep(ticked, { on: today, at: 6 })).toBe(ticked);
});

test('a step from yesterday cannot be ticked', () => {
  const old = act.chooseStep(emptyData(), 'read-statement', '2026-12-23');
  expect(act.tickStep(old, { on: today, at: 5 })).toBe(old);
});

test('actions never change the data they are given', () => {
  const before = twoDebts();
  const copy = structuredClone(before);
  act.removeDebt(before, 'card');
  act.addLog(before, { kind: 'hard', on: today, at: 1 }, today);
  act.editGoal(before, 'rainy', { name: 'New', targetPence: 1, startSavedPence: 0 });
  expect(before).toEqual(copy);
});
