import type { DayKey } from './types';

const two = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Midday, so clock changes never move a date. */
export function toDate(day: DayKey): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y!, m! - 1, d!, 12);
}

export function addDays(day: DayKey, n: number): DayKey {
  const date = toDate(day);
  date.setDate(date.getDate() + n);
  return dayKey(date);
}

export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);
}

export function monthGrid(today: DayKey): DayKey[] {
  const month = today.slice(0, 7);
  const [y, m] = month.split('-').map(Number);
  const length = new Date(y!, m!, 0).getDate();
  return Array.from({ length }, (_, i) => `${month}-${two(i + 1)}`);
}

export function showDay(day: DayKey): string {
  return toDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

export function monthName(day: DayKey): string {
  return toDate(day).toLocaleDateString('en-GB', { month: 'long' });
}
