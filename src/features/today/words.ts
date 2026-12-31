import { showPounds } from '@/domain/money';
import type { AppData, Log, StickerKind } from '@/domain/types';

export type PickKind = Exclude<StickerKind, 'step'>;

export const LABELS: Record<StickerKind, string> = {
  pay: 'Paid some debt',
  save: 'Saved something',
  skip: 'Skipped a spend',
  hard: 'Just a hard day',
  step: 'Did a small step',
};

export const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export function describeLog(data: AppData, log: Log): string {
  if (log.kind === 'pay') return `Paid ${showPounds(log.pence ?? 0)} off ${data.debts.find((d) => d.id === log.debtId)?.name ?? 'a debt'}`;
  if (log.kind === 'save') return `Saved ${showPounds(log.pence ?? 0)} for ${data.goals.find((g) => g.id === log.goalId)?.name ?? 'a goal'}`;
  return LABELS[log.kind];
}
