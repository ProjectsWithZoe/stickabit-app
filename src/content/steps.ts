/** The same neutral list on every story. */
export const STEPS = [
  { id: 'balance', label: 'Check a balance' },
  { id: 'statement', label: 'Read a statement' },
  { id: 'letter', label: 'Open a letter' },
  { id: 'question', label: 'Write down a question for a free adviser' },
] as const satisfies readonly { id: string; label: string }[];
