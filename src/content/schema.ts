import { z } from 'zod';

const text = z.string().trim().min(1);

export const topics = ['paying-off', 'saving', 'spending', 'behind', 'family'] as const;

const amount = z.number().nonnegative();

/** The money facts, in the same order on every story. null or [] means nobody said. */
const snapshot = z.strictObject({
  currency: z.enum(['GBP', 'USD', 'other']),
  household: text.nullable(),
  work: text.nullable(),
  income: z.strictObject({ amount, period: z.enum(['month', 'year']), tax: z.enum(['before', 'after', 'unknown']) }).nullable(),
  debts: z.array(z.strictObject({ type: text, amount: amount.nullable(), ratePercent: amount.nullable(), monthlyPayment: amount.nullable() })),
  savings: amount.nullable(),
  goals: z.array(z.strictObject({ name: text, amount: amount.nullable(), by: text.nullable() })),
  outgoings: z.array(z.strictObject({ name: text, monthly: amount })),
});

const draft = z.strictObject({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  status: z.enum(['draft', 'ready']),
  basis: z.enum(['made-up', 'post']),
  country: z.enum(['UK', 'US', 'other']).nullable(),
  question: text,
  topics: z.array(z.enum(topics)).min(1),
  snapshot,
  situation: text,
  options: z.array(z.strictObject({ name: text, good: text, but: text })).max(4),
  ask: z.array(text),
  support: z.array(z.enum(['crisis', 'gambling'])),
  sources: z.array(z.strictObject({ title: text, url: z.url({ protocol: /^https$/ }) })),
  lastChecked: z.iso.date().nullable(),
  adviserChecked: z.boolean(),
});

/** Nobody sees a story as ready until it has been checked against a source. */
export const storySchema = draft.superRefine((s, ctx) => {
  if (s.status !== 'ready') return;
  if (!s.lastChecked) ctx.addIssue('A ready story needs lastChecked.');
  if (!s.sources.length) ctx.addIssue('A ready story needs a source.');
  if (s.options.length < 2) ctx.addIssue('A ready story needs at least two options.');
});

export type Story = z.infer<typeof storySchema>;
export type Topic = (typeof topics)[number];
export type Snapshot = Story['snapshot'];
