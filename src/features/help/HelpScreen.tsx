import Link from 'next/link';
import { CONTACTS, type Contact } from '@/config';
import { Card, type Tone } from '@/ui/Card';
import { ScreenHeader } from '@/ui/ScreenHeader';
import styles from './help.module.css';

function ContactCard({ contact, tone, tilt }: { contact: Contact; tone: Tone; tilt: number }) {
  return (
    <Card tone={tone} tilt={tilt} className={styles.contact}>
      <h3>{contact.name}</h3>
      <p>{contact.about}</p>
      <a href={`tel:${contact.tel}`} className={styles.call}>Call {contact.phone}</a>
      <p className="small">{contact.hours}</p>
      <a href={contact.site} rel="noreferrer" className={styles.site}>{contact.name} website</a>
    </Card>
  );
}

/** Needs no saved data, so it works even when the browser blocks storage. */
export function HelpScreen() {
  return (
    <>
      <ScreenHeader title="Help"><p>Real people, free to call. None of them will judge you.</p></ScreenHeader>
      <section aria-labelledby="urgent" className={styles.part}>
        <h2 id="urgent">If it feels too much</h2>
        <p className={styles.danger}>If you or someone else is in danger right now, call <a href="tel:999">999</a>.</p>
        <ContactCard contact={CONTACTS.samaritans} tone="sky" tilt={-0.8} />
      </section>
      <section aria-labelledby="debt" className={styles.part}>
        <h2 id="debt">Free debt advice</h2>
        <ContactCard contact={CONTACTS.stepchange} tone="lime" tilt={0.8} />
        <ContactCard contact={CONTACTS.nationalDebtline} tone="white" tilt={-0.8} />
      </section>
      <section aria-labelledby="gambling" className={styles.part}>
        <h2 id="gambling">If gambling is part of it</h2>
        <ContactCard contact={CONTACTS.gamcare} tone="blush" tilt={0.8} />
      </section>
      <div className={styles.links}>
        <Link href="/settings">Settings and backups</Link>
        <Link href="/privacy">Privacy, in plain English</Link>
      </div>
    </>
  );
}
