import { emptyData } from './types';
import type { AppData } from './types';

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
