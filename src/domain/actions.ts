import type { AppData, BalanceUpdate, DayKey, Debt, Goal, Log, Plan, Withdrawal } from './types';

export class FutureDayError extends Error {
  constructor() {
    super('That day has not happened yet.');
    this.name = 'FutureDayError';
  }
}

export function newId(): string {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

type New<T extends { id: string }> = Omit<T, 'id'> & { id?: string };
const withId = <T extends { id: string }>(item: New<T>): T => ({ ...item, id: item.id ?? newId() }) as T;
const change = <T extends { id: string }>(items: T[], id: string, patch: Partial<T>): T[] => items.map((x) => (x.id === id ? { ...x, ...patch } : x));

export const addDebt = (data: AppData, debt: Omit<New<Debt>, 'removed'>): AppData => ({ ...data, debts: [...data.debts, withId<Debt>({ ...debt, removed: false })] });
export const editDebt = (data: AppData, id: string, patch: Pick<Debt, 'name' | 'startPence'>): AppData => ({ ...data, debts: change(data.debts, id, patch) });
export const removeDebt = (data: AppData, id: string): AppData => ({ ...data, debts: change(data.debts, id, { removed: true }) });
export const restoreDebt = (data: AppData, id: string): AppData => ({ ...data, debts: change(data.debts, id, { removed: false }) });

export const addGoal = (data: AppData, goal: Omit<New<Goal>, 'removed'>): AppData => ({ ...data, goals: [...data.goals, withId<Goal>({ ...goal, removed: false })] });
export const editGoal = (data: AppData, id: string, patch: Pick<Goal, 'name' | 'targetPence' | 'startSavedPence'>): AppData => ({ ...data, goals: change(data.goals, id, patch) });
export const removeGoal = (data: AppData, id: string): AppData => ({ ...data, goals: change(data.goals, id, { removed: true }) });
export const restoreGoal = (data: AppData, id: string): AppData => ({ ...data, goals: change(data.goals, id, { removed: false }) });

export function addLog(data: AppData, log: New<Log>, today: DayKey): AppData {
  if (log.on > today) throw new FutureDayError();
  return { ...data, logs: [...data.logs, withId<Log>(log)] };
}

export function removeLog(data: AppData, id: string): AppData {
  const log = data.logs.find((l) => l.id === id);
  if (!log) return data;
  const untick = log.kind === 'step' && data.step?.on === log.on;
  return { ...data, logs: data.logs.filter((l) => l.id !== id), step: untick && data.step ? { ...data.step, done: false } : data.step };
}

export const updateBalance = (data: AppData, update: New<BalanceUpdate>): AppData => ({ ...data, updates: [...data.updates, withId<BalanceUpdate>(update)] });

export function withdraw(data: AppData, withdrawal: New<Withdrawal>, today: DayKey): AppData {
  if (withdrawal.on > today) throw new FutureDayError();
  return { ...data, withdrawals: [...data.withdrawals, withId<Withdrawal>(withdrawal)] };
}

export const removeWithdrawal = (data: AppData, id: string): AppData => ({ ...data, withdrawals: data.withdrawals.filter((w) => w.id !== id) });

export const setPlan = (data: AppData, plan: Plan | null): AppData => ({ ...data, plan });

export const chooseStep = (data: AppData, id: string, today: DayKey): AppData => ({ ...data, step: { id, on: today, done: false } });

export function tickStep(data: AppData, { id, on, at }: { id?: string; on: DayKey; at: number }): AppData {
  if (!data.step || data.step.done || data.step.on !== on) return data;
  return addLog({ ...data, step: { ...data.step, done: true } }, { id, kind: 'step', on, at }, on);
}
