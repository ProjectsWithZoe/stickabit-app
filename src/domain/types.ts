import { z } from 'zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const pence = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const id = z.string().min(1);

export const stickerKinds = ['pay', 'save', 'skip', 'hard', 'step'] as const;

export const appDataSchema = z.object({
  version: z.literal(1),
  debts: z.array(z.object({ id, name: z.string(), startPence: pence, owedPence: pence, createdOn: day, createdAt: z.number(), removed: z.boolean() })),
  goals: z.array(z.object({ id, name: z.string(), targetPence: pence, startSavedPence: pence, removed: z.boolean() })),
  logs: z.array(z.object({ id, kind: z.enum(stickerKinds), on: day, at: z.number(), debtId: id.optional(), goalId: id.optional(), pence: pence.optional() })),
  updates: z.array(z.object({ id, debtId: id, pence, on: day, at: z.number() })),
  withdrawals: z.array(z.object({ id, goalId: id, pence, on: day, at: z.number() })),
  plan: z.object({ incomePence: pence, lines: z.array(z.object({ id, group: z.enum(['living', 'debt', 'saving']), label: z.string(), pence })) }).nullable(),
  step: z.object({ id, on: day, done: z.boolean() }).nullable(),
  lastBackupOn: day.nullable(),
});

/** Everything the app knows about a person. Amounts are whole pence. */
export type AppData = z.infer<typeof appDataSchema>;
export type StickerKind = (typeof stickerKinds)[number];
/** A date on the person's own device, as YYYY-MM-DD. */
export type DayKey = string;
export type Debt = AppData['debts'][number];
export type Goal = AppData['goals'][number];
export type Log = AppData['logs'][number];
export type BalanceUpdate = AppData['updates'][number];
export type Withdrawal = AppData['withdrawals'][number];
export type Plan = NonNullable<AppData['plan']>;
export type PlanLine = Plan['lines'][number];

export function emptyData(): AppData {
  return { version: 1, debts: [], goals: [], logs: [], updates: [], withdrawals: [], plan: null, step: null, lastBackupOn: null };
}
