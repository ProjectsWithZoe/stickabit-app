'use client';

import Link from 'next/link';
import { useState } from 'react';
import { STEPS } from '@/content/steps';
import { useAppData } from '@/data/useAppData';
import { chooseStep } from '@/domain/actions';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import styles from './stories.module.css';

export function StepPicker() {
  const { change } = useAppData();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);

  const choose = async (step: (typeof STEPS)[number]) => {
    const ok = await change((d, now) => chooseStep(d, step.id, now.today));
    setFailed(!ok);
    if (!ok) return;
    setChosen(step.label);
    setOpen(false);
  };

  return (
    <>
      <Button wide onClick={() => setOpen(true)}>Pick a small step for today</Button>
      {chosen && (
        <div role="status" className={styles.chosen}>
          <p>{chosen} is waiting on Today.</p>
          <Link href="/">Go to Today</Link>
        </div>
      )}
      {open && (
        <Dialog open title="One small step" onClose={() => setOpen(false)}>
          <div className="stack">
            {STEPS.map((s) => <Button key={s.id} variant="ghost" wide onClick={() => void choose(s)}>{s.label}</Button>)}
            {failed && <SaveProblem />}
          </div>
        </Dialog>
      )}
    </>
  );
}
