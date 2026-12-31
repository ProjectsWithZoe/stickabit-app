import Link from 'next/link';
import { CONTACTS } from '@/config';
import type { Story } from '@/content/schema';
import { toDate } from '@/domain/days';
import { Card, type Tone } from '@/ui/Card';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { AtAGlance } from './AtAGlance';
import { StepPicker } from './StepPicker';
import styles from './stories.module.css';

const TONES: Tone[] = ['lime', 'sky', 'blush', 'white'];
const TILTS = [-1, 1, -0.8, 0.8];
const BASIS = {
  'made-up': 'Made-up example.',
  post: 'Based on a post someone shared online, reworded with figures rounded.',
};
const SUPPORT = { crisis: CONTACTS.samaritans, gambling: CONTACTS.gamcare };

function Checked({ story }: { story: Story }) {
  if (story.status === 'draft') return <p><strong>Draft. Not checked yet.</strong></p>;
  const day = toDate(story.lastChecked!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return <p className="quiet">Last checked {day}.{story.adviserChecked && ' Checked by an adviser.'}</p>;
}

export function StoryPage({ story }: { story: Story }) {
  return (
    <>
      <ScreenHeader title={story.question} back={{ href: '/stories', label: 'Stories' }} />
      {story.support.length > 0 && (
        <section aria-labelledby="support" className={styles.support}>
          <h2 id="support">Talk to someone now</h2>
          <ul>
            {story.support.map((s) => (
              <li key={s}>
                <a href={`tel:${SUPPORT[s].tel}`}>{SUPPORT[s].name}:&nbsp;<span>{SUPPORT[s].phone}</span></a>
                <p className="small">{SUPPORT[s].hours}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className={`section ${styles.situation}`}>{story.situation}</p>
      <p className={`small quiet ${styles.basis}`}>{BASIS[story.basis]}</p>
      <AtAGlance story={story} />
      <section aria-labelledby="options" className={styles.options}>
        <h2 id="options" className="visually-hidden">Ways it could go</h2>
        {story.options.map((o, i) => (
          <Card key={o.name} as="article" tone={TONES[i % TONES.length]!} tilt={TILTS[i % TILTS.length]}>
            <h3>{o.name}</h3>
            <p><strong>Good:</strong> {o.good}</p>
            <p><strong>But:</strong> {o.but}</p>
          </Card>
        ))}
      </section>
      <section aria-labelledby="ask" className={styles.ask}>
        <h2 id="ask">Ask yourself</h2>
        <ul>{story.ask.map((q) => <li key={q}>{q}</li>)}</ul>
      </section>
      <div className={styles.end}>
        <StepPicker />
        <p className="small quiet">Want to talk it through? StepChange and National Debtline are free. <Link href="/help">See how to reach them</Link></p>
      </div>
      {story.sources.length > 0 ? (
        <section aria-labelledby="sources" className={styles.sources}>
          <h2 id="sources">Where the facts come from</h2>
          <ul>{story.sources.map((s) => <li key={s.url}><a href={s.url} rel="noreferrer">{s.title}</a></li>)}</ul>
          <Checked story={story} />
        </section>
      ) : <div className={styles.sources}><Checked story={story} /></div>}
    </>
  );
}
