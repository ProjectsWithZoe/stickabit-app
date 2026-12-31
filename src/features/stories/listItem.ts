import type { Story } from '@/content/schema';

/** The parts of a story the list shows. The rest stays on its own page, which keeps the list small. */
export type ListItem = Pick<Story, 'slug' | 'question' | 'topics' | 'country'> & { options: string[] };

const toListItem = ({ slug, question, topics, country, options }: Story): ListItem => ({ slug, question, topics, country, options: options.map((o) => o.name) });

const COUNTRIES: Story['country'][] = ['UK', null, 'US', 'other'];

/** UK stories first, then those that do not say, then the US and other countries. Everyone sees the same order. */
export const toList = (stories: Story[]): ListItem[] =>
  [...stories].sort((a, b) => COUNTRIES.indexOf(a.country) - COUNTRIES.indexOf(b.country) || a.order - b.order).map(toListItem);
