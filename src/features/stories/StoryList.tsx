'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Topic } from '@/content/schema';
import { Card, type Tone } from '@/ui/Card';
import { ScreenHeader } from '@/ui/ScreenHeader';
import type { ListItem } from './listItem';
import styles from './stories.module.css';

const FILTERS: { id: Topic | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'paying-off', label: 'Paying off' },
  { id: 'saving', label: 'Saving' },
  { id: 'spending', label: 'Income and spending' },
  { id: 'behind', label: 'Behind on payments' },
  { id: 'family', label: 'Family' },
];
const TONES: Tone[] = ['pink', 'white', 'lime', 'white', 'sky', 'white'];
const TILTS = [-1.2, 1, -0.8, 1.2, -1, 0.8];

export function StoryList({ stories }: { stories: ListItem[] }) {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const shown = stories.filter((s) => topic === 'all' || s.topics.includes(topic));
  return (
    <>
      <ScreenHeader title="People like me">
        <p>Questions people ask, each with a few ways it could go. Some are made-up examples and some are based on posts people shared online. None of it is advice.</p>
        <div role="group" aria-label="Topic" className={styles.filters}>
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={styles.filter} aria-pressed={topic === f.id} onClick={() => setTopic(f.id)}>{f.label}</button>
          ))}
        </div>
      </ScreenHeader>
      <ul className={styles.list}>
        {shown.map((s) => {
          const i = stories.indexOf(s);
          return (
            <Card key={s.slug} as="li" tone={TONES[i % TONES.length]!} tilt={TILTS[i % TILTS.length]} className={i === 0 ? styles.first : ''}>
              <Link href={`/stories/${s.slug}`} className={styles.link}>
                <h2>{s.question}</h2>
                <ul className={styles.chips}>{s.options.map((o) => <li key={o}>{o}</li>)}</ul>
              </Link>
            </Card>
          );
        })}
      </ul>
    </>
  );
}
