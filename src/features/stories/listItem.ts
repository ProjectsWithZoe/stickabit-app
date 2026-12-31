import type { Story } from '@/content/schema';

/** The parts of a story the list shows. The rest stays on its own page, which keeps the list small. */
export type ListItem = Pick<Story, 'slug' | 'question' | 'topics'> & { options: string[] };

export const toListItem = ({ slug, question, topics, options }: Story): ListItem => ({ slug, question, topics, options: options.map((o) => o.name) });
