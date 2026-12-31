import { addDays } from './days';
import { emptyData } from './types';
import type { AppData, DayKey, Log, StickerKind } from './types';

/** The figures shown in the approved design: £2,700 cleared and £5,700 to go. */
export function twoDebts(): AppData {
  return {
    ...emptyData(),
    debts: [
      { id: 'card', name: 'Credit card', startPence: 240000, owedPence: 90000, createdOn: '2026-12-01', createdAt: 1, removed: false },
      { id: 'loan', name: 'Loan', startPence: 600000, owedPence: 480000, createdOn: '2026-12-01', createdAt: 1, removed: false },
    ],
    goals: [{ id: 'rainy', name: 'Rainy day', targetPence: 100000, startSavedPence: 64000, removed: false }],
  };
}

export function oneDebt(startPence: number, owedPence: number): AppData {
  return { ...emptyData(), debts: [{ id: 'd', name: 'Card', startPence, owedPence, createdOn: '2026-12-01', createdAt: 1, removed: false }] };
}


const PATTERN: (StickerKind | null)[] = [
  'pay', 'skip', null, 'save', 'hard', 'skip', 'pay', null, 'skip', 'save', 'skip', null,
  'hard', 'pay', 'skip', 'save', null, 'skip', 'hard', 'pay', 'skip', null, 'save',
];

/** For tests: a made-up person with a plan, £2,700 cleared and £5,700 to go. Dates follow today. */
export function plannedData(today: DayKey): AppData {
  const past = PATTERN.map((_, i) => addDays(today, i - PATTERN.length));
  const logs = past.flatMap((on, i): Log[] => {
    const kind = PATTERN[i];
    if (!kind) return [];
    const base = { id: `log-${on}`, kind, on, at: i };
    if (kind === 'pay') return [{ ...base, debtId: i % 2 ? 'loan' : 'card', pence: 6000 }];
    if (kind === 'save') return [{ ...base, goalId: 'rainy', pence: 2500 }];
    return [base];
  });
  const paid = (debtId: string) => logs.filter((l) => l.debtId === debtId).reduce((a, l) => a + (l.pence ?? 0), 0);
  const saved = logs.filter((l) => l.goalId === 'rainy').reduce((a, l) => a + (l.pence ?? 0), 0);
  const createdOn = addDays(past[0]!, -1);
  return {
    version: 1,
    debts: [
      { id: 'card', name: 'Credit card', startPence: 240000, owedPence: 90000 + paid('card'), createdOn, createdAt: 0, removed: false },
      { id: 'loan', name: 'Loan', startPence: 600000, owedPence: 480000 + paid('loan'), createdOn, createdAt: 0, removed: false },
    ],
    goals: [
      { id: 'rainy', name: 'Rainy day', targetPence: 100000, startSavedPence: 64000 - saved, removed: false },
      { id: 'trip', name: 'Family trip', targetPence: 60000, startSavedPence: 18000, removed: false },
    ],
    logs,
    updates: [],
    withdrawals: [],
    plan: {
      incomePence: 215000,
      lines: [
        { id: 'rent', group: 'living', label: 'Rent', pence: 78000 },
        { id: 'food', group: 'living', label: 'Food', pence: 30000 },
        { id: 'bills', group: 'living', label: 'Bills', pence: 24000 },
        { id: 'travel', group: 'living', label: 'Travel', pence: 16000 },
        { id: 'card', group: 'debt', label: 'Credit card', pence: 12000 },
        { id: 'loan', group: 'debt', label: 'Loan', pence: 20000 },
        { id: 'rainy', group: 'saving', label: 'Rainy day', pence: 10000 },
        { id: 'trip', group: 'saving', label: 'Family trip', pence: 5000 },
      ],
    },
    step: null,
    lastBackupOn: today,
  };
}
