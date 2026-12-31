'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import type { Topic } from '@/content/schema';
import { Button } from '@/ui/Button';
import { Card, type Tone } from '@/ui/Card';
import { ScreenHeader } from '@/ui/ScreenHeader';
import type { ListItem } from './listItem';
import styles from './stories.module.css';

type Country = 'all' | 'UK' | 'US' | 'other';
type Choice<T> = { id: T; label: string };

const TOPICS: Choice<Topic | 'all'>[] = [
  { id: 'all', label: 'All' },
  { id: 'paying-off', label: 'Paying off' },
  { id: 'saving', label: 'Saving' },
  { id: 'spending', label: 'Income and spending' },
  { id: 'behind', label: 'Behind on payments' },
  { id: 'family', label: 'Family' },
];
const COUNTRIES: Choice<Country>[] = [
  { id: 'all', label: 'All' },
  { id: 'UK', label: 'UK' },
  { id: 'US', label: 'US' },
  { id: 'other', label: 'Other or not stated' },
];
const TONES: Tone[] = ['pink', 'white', 'lime', 'white', 'sky', 'white'];
const TILTS = [-1.2, 1, -0.8, 1.2, -1, 0.8];
const STEP = 20;

function Filter<T extends string>({ label, choices, value, onPick }: { label: string; choices: Choice<T>[]; value: T; onPick: (id: T) => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={styles.group}>
      <p id={id} className={styles.label}>{label}</p>
      <div className={styles.filters}>
        {choices.map((c) => (
          <button key={c.id} type="button" className={styles.filter} aria-pressed={value === c.id} onClick={() => onPick(c.id)}>{c.label}</button>
        ))}
      </div>
    </div>
  );
}

export function StoryList({ stories }: { stories: ListItem[] }) {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [country, setCountry] = useState<Country>('all');
  const [limit, setLimit] = useState(STEP);
  const list = useRef<HTMLUListElement>(null);
  const found = stories.filter((s) => (topic === 'all' || s.topics.includes(topic)) && (country === 'all' || (s.country ?? 'other') === country));

  // The button moves down or goes away, so the first new story takes the focus.
  useEffect(() => {
    if (limit > STEP) list.current?.querySelectorAll('a')[limit - STEP]?.focus();
  }, [limit]);

  return (
    <>
      <ScreenHeader title="People like me">
        <p>Questions people ask, each with a few ways it could go. Some are made-up examples and some are based on posts people shared online. None of it is advice.</p>
        <Filter label="Topic" choices={TOPICS} value={topic} onPick={(id) => { setTopic(id); setLimit(STEP); }} />
        <Filter label="Country" choices={COUNTRIES} value={country} onPick={(id) => { setCountry(id); setLimit(STEP); }} />
        <p role="status" className={styles.count}>{found.length === 0 ? 'No stories here. Try another topic or country.' : `${found.length} ${found.length === 1 ? 'story' : 'stories'}`}</p>
      </ScreenHeader>
      <ul ref={list} className={styles.list}>
        {found.slice(0, limit).map((s) => {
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
      {found.length > limit && <div className={styles.more}><Button variant="ghost" wide onClick={() => setLimit(limit + STEP)}>Show more</Button></div>}
    </>
  );
}
