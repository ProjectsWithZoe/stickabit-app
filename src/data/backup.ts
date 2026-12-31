import { dayKey, daysBetween, toDate } from '@/domain/days';
import { appDataSchema, type AppData, type DayKey } from '@/domain/types';

export const makeBackup = (data: AppData): Blob => new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });

/** The right shape is not enough: every entry must point at something real, on a real day. */
function makesSense(data: AppData): boolean {
  const { debts, goals, logs, updates, withdrawals } = data;
  const isUnique = (items: { id: string }[]) => new Set(items.map((x) => x.id)).size === items.length;
  const hasDebt = (id?: string) => debts.some((d) => d.id === id);
  const hasGoal = (id?: string) => goals.some((g) => g.id === id);
  const days = [...debts.map((d) => d.createdOn), ...[...logs, ...updates, ...withdrawals].map((x) => x.on), data.step?.on, data.lastBackupOn];
  return (
    [debts, goals, logs, updates, withdrawals, data.plan?.lines ?? []].every(isUnique) &&
    days.every((d) => !d || dayKey(toDate(d)) === d) &&
    logs.every((l) => (l.kind === 'pay' ? hasDebt(l.debtId) && !!l.pence : l.kind === 'save' ? hasGoal(l.goalId) && !!l.pence : true)) &&
    updates.every((u) => hasDebt(u.debtId)) &&
    withdrawals.every((w) => hasGoal(w.goalId))
  );
}

export function readBackup(text: string): { ok: true; data: AppData } | { ok: false } {
  try {
    const data = appDataSchema.parse(JSON.parse(text));
    return makesSense(data) ? { ok: true, data } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** A week after the first log, then 30 days after each backup. */
export function backupDue(data: AppData, today: DayKey): boolean {
  if (!data.logs.length) return false;
  if (data.lastBackupOn) return daysBetween(data.lastBackupOn, today) >= 30;
  const first = data.logs.reduce((min, l) => (l.on < min ? l.on : min), today);
  return daysBetween(first, today) >= 7;
}
