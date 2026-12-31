'use client';

import { useId, useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { monthName } from '@/domain/days';
import { showPounds } from '@/domain/money';
import { daysLogged, debtBalance, goalSaved, paymentCounts } from '@/domain/totals';
import type { AppData, Log } from '@/domain/types';
import { Button, ButtonLink } from '@/ui/Button';
import { SaveProblem } from '@/ui/Field';
import { HelpLink } from '@/ui/ScreenHeader';
import { Sticker } from '@/ui/Sticker';
import { useModal } from '@/ui/useModal';
import styles from './today.module.css';

function words(data: AppData, log: Log): { title: string; text: string } {
  const n = daysLogged(data, log.on);
  const days = `That’s ${n} ${n === 1 ? 'day' : 'days'} logged in ${monthName(log.on)}`;
  const amount = showPounds(log.pence ?? 0);
  switch (log.kind) {
    case 'pay': {
      const name = data.debts.find((d) => d.id === log.debtId)?.name ?? 'This debt';
      const left = debtBalance(data, log.debtId ?? '');
      if (!paymentCounts(data, { debtId: log.debtId ?? '', on: log.on, at: log.at })) {
        return { title: `${amount} paid.`, text: `This was before your last balance for ${name}, so that stays at ${showPounds(left)}. ${days}.` };
      }
      return { title: `${amount} paid.`, text: `${left === 0 ? `${name} is cleared.` : `${name} is down to ${showPounds(left)}.`} ${days}.` };
    }
    case 'save': {
      const name = data.goals.find((g) => g.id === log.goalId)?.name ?? 'Your goal';
      return { title: `${amount} saved.`, text: `${name} now has ${showPounds(goalSaved(data, log.goalId ?? ''))}. ${days}.` };
    }
    case 'skip':
      return { title: 'Spend skipped.', text: `You noticed it and let it go by. ${days}.` };
    case 'step':
      return { title: 'Small step done.', text: `One less thing to think about. ${days}.` };
    case 'hard':
      return { title: 'Hard days count too.', text: `You still turned up. ${days}, and this one is worth the same as the rest.` };
  }
}

type Props = { log: Log; onUndo: () => Promise<boolean>; onClose: () => void };

export function LoggedScreen({ log, onUndo, onClose }: Props) {
  const { data } = useAppData();
  const ref = useModal(true);
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  // Fixed when it opens, so Undo does not change the words on the way out.
  const [{ title, text }] = useState(() => words(data, log));
  return (
    <dialog ref={ref} className={styles.logged} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className={styles.loggedInner}>
        <div className={styles.loggedTop}><HelpLink /></div>
        <div className={styles.loggedSticker}><Sticker kind={log.kind} size={190} tilt={-7} /></div>
        <div className={styles.loggedWords}>
          <h1 id={titleId}>{title}</h1>
          <p>{text}</p>
          {log.kind === 'hard' && <ButtonLink href="/help" variant="ghost">Talk to someone, free</ButtonLink>}
        </div>
        <div className={styles.loggedActions}>
          {failed && <SaveProblem />}
          <Button variant="ink" wide autoFocus onClick={onClose}>Stick it on the sheet</Button>
          <Button variant="text" wide onClick={async () => setFailed(!(await onUndo()))}>Undo</Button>
        </div>
      </div>
    </dialog>
  );
}
