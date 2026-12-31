import { z } from 'zod';

const text = z.string().trim().min(1);

export const topics = ['paying-off', 'saving', 'stuck', 'family'] as const;

const draft = z.strictObject({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  status: z.enum(['draft', 'ready']),
  question: text,
  topics: z.array(z.enum(topics)).min(1),
  situation: text,
  options: z.array(z.strictObject({ name: text, good: text, but: text })),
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
