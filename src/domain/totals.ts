import { daysBetween } from './days';
import type { AppData, DayKey, Debt, Goal, PlanLine, StickerKind } from './types';

type Moment = { on: DayKey; at: number };
const isAfter = (a: Moment, b: Moment) => (a.on === b.on ? a.at > b.at : a.on > b.on);
const latest = <T extends Moment>(items: T[]): T | undefined => items.reduce<T | undefined>((best, x) => (!best || isAfter(x, best) ? x : best), undefined);
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

export const activeDebts = (data: AppData): Debt[] => data.debts.filter((d) => !d.removed);
export const activeGoals = (data: AppData): Goal[] => data.goals.filter((g) => !g.removed);

function lastKnown(data: AppData, debt: Debt): Moment & { pence: number } {
  // The last one entered, not the latest date, so a clock that was once wrong cannot block a correction.
  return data.updates.findLast((u) => u.debtId === debt.id) ?? { on: debt.createdOn, at: debt.createdAt, pence: debt.owedPence };
}

/** False for a payment made before the last balance, because that balance already includes it. */
export function paymentCounts(data: AppData, { debtId, on, at }: Moment & { debtId: string }): boolean {
  const debt = data.debts.find((d) => d.id === debtId);
  return !!debt && isAfter({ on, at }, lastKnown(data, debt));
}

/** The latest balance someone gave us, minus payments made after it. */
export function debtBalance(data: AppData, debtId: string): number {
  const debt = data.debts.find((d) => d.id === debtId);
  if (!debt) return 0;
  const known = lastKnown(data, debt);
  const paid = data.logs.filter((l) => l.kind === 'pay' && l.debtId === debtId && isAfter(l, known));
  return Math.max(0, known.pence - sum(paid.map((l) => l.pence ?? 0)));
}

export const startTotal = (data: AppData) => sum(activeDebts(data).map((d) => d.startPence));
export const owedTotal = (data: AppData) => sum(activeDebts(data).map((d) => debtBalance(data, d.id)));
/** Below zero when someone owes more than when they started. */
export const clearedTotal = (data: AppData) => startTotal(data) - owedTotal(data);

export function goalSaved(data: AppData, goalId: string): number {
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) return 0;
  const added = data.logs.filter((l) => l.kind === 'save' && l.goalId === goalId).map((l) => l.pence ?? 0);
  const taken = data.withdrawals.filter((w) => w.goalId === goalId).map((w) => w.pence);
  return Math.max(0, goal.startSavedPence + sum(added) - sum(taken));
}

export const savedTotal = (data: AppData) => sum(activeGoals(data).map((g) => goalSaved(data, g.id)));

/** The next near target, so progress never feels endless. */
export function nextMark(data: AppData): { target: number; toGo: number } | null {
  const start = startTotal(data);
  const cleared = clearedTotal(data);
  if (start === 0 || cleared < 0 || cleared >= start) return null;
  const step = start < 200_000 ? 10_000 : start < 1_000_000 ? 50_000 : 100_000;
  const target = Math.min(start, (Math.floor(cleared / step) + 1) * step);
  return { target, toGo: target - cleared };
}

export function daysLogged(data: AppData, today: DayKey): number {
  const month = today.slice(0, 7);
  return new Set(data.logs.filter((l) => l.on.startsWith(month)).map((l) => l.on)).size;
}

export function stickerFor(data: AppData, day: DayKey): StickerKind | null {
  return latest(data.logs.filter((l) => l.on === day))?.kind ?? null;
}

/** Plan lines, without those for a debt or goal that has been removed. */
export function planLines(data: AppData): PlanLine[] {
  const removed = new Set([...data.debts, ...data.goals].filter((x) => x.removed).map((x) => x.id));
  return (data.plan?.lines ?? []).filter((l) => !removed.has(l.id));
}

export function planTotals(data: AppData) {
  const lines = planLines(data);
  const of = (group: 'living' | 'debt' | 'saving') => sum(lines.filter((l) => l.group === group).map((l) => l.pence));
  return { income: data.plan?.incomePence ?? 0, living: of('living'), debt: of('debt'), saving: of('saving') };
}

export function leftOver(data: AppData): number {
  const { income, living, debt, saving } = planTotals(data);
  return income - living - debt - saving;
}

/** Interest makes real balances drift, so ask after 30 days. */
export function staleDebts(data: AppData, today: DayKey): Debt[] {
  return activeDebts(data).filter((d) => debtBalance(data, d.id) > 0 && daysBetween(lastKnown(data, d).on, today) >= 30);
}
