'use client';

import { useState } from 'react';
import { APP_NAME } from '@/config';
import { useAppData } from '@/data/useAppData';
import { Button } from '@/ui/Button';
import { SaveProblem } from '@/ui/Field';
import { HelpLink } from '@/ui/ScreenHeader';
import { Sticker } from '@/ui/Sticker';
import { AddDialog } from './AddDialog';
import styles from './welcome.module.css';

export function Welcome() {
  const { enterSample } = useAppData();
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <div className={styles.top}>
        <p className={styles.name}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small vector file, nothing to optimise */}
          <img src="/logo.svg" alt="" width={56} height={56} />
          {APP_NAME}
        </p>
        <HelpLink />
      </div>
      <div className={styles.stickers}>
        <Sticker kind="pay" size={72} tilt={-7} />
        <Sticker kind="save" size={72} tilt={5} />
        <Sticker kind="skip" size={72} tilt={-4} />
        <Sticker kind="hard" size={72} tilt={6} />
      </div>
      <div className={styles.words}>
        <h1>One small thing a day</h1>
        <p>Get a sticker each day you turn up, while you pay off debt and build savings. Hard days count too.</p>
      </div>
      <div className={styles.actions}>
        <Button wide onClick={() => setAdding(true)}>Add a debt or savings goal</Button>
        <Button variant="ghost" wide onClick={async () => setFailed(!(await enterSample()))}>Try with sample data</Button>
        {failed && <SaveProblem />}
        <p className="small quiet">Free, with no account. What you type stays on this device.</p>
      </div>
      {adding && <AddDialog onClose={() => setAdding(false)} />}
    </>
  );
}
