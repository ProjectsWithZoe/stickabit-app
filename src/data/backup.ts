import { daysBetween } from '@/domain/days';
import { appDataSchema, type AppData, type DayKey } from '@/domain/types';

export const makeBackup = (data: AppData): Blob => new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });

export function readBackup(text: string): { ok: true; data: AppData } | { ok: false } {
  try {
    return { ok: true, data: appDataSchema.parse(JSON.parse(text)) };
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
