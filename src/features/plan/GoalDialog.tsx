'use client';

import { useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { editGoal, newId, removeGoal, withdraw } from '@/domain/actions';
import { showDay } from '@/domain/days';
import { showPounds } from '@/domain/money';
import { goalSaved } from '@/domain/totals';
import { GoalForm } from '@/features/welcome/GoalForm';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';
import styles from './plan.module.css';

type Props = { goalId: string; onTakenOut: (withdrawalId: string) => void; onRemoved: () => void; onClose: () => void };

function TakeOutForm({ goalId, onTakenOut }: Pick<Props, 'goalId' | 'onTakenOut'>) {
  const { data, change } = useAppData();
  const [amount, setAmount] = useState('');
  const { errors, failed, busy, submit } = useSaveForm();
  const check = () => {
    const read = readMoney(amount, { aboveZero: true });
    const there = goalSaved(data, goalId);
    return {
      errors: { amount: read.error ?? (read.pence! > there ? `There is ${showPounds(there)} in here.` : undefined) },
      save: async () => {
        const id = newId();
        const ok = await change((d, now) => withdraw(d, { id, goalId, pence: read.pence!, on: now.today, at: now.at }, now.today));
        if (ok) onTakenOut(id);
        return ok;
      },
    };
  };
  return (
    <form className="stack" noValidate onSubmit={submit(check)}>
      <MoneyField label="How much did you take out?" name="amount" value={amount} onChange={setAmount} error={errors.amount} hint="That’s what it’s there for." />
      {failed && <SaveProblem />}
      <Button type="submit" wide disabled={busy}>Save</Button>
    </form>
  );
}

export function GoalDialog({ goalId, onTakenOut, onRemoved, onClose }: Props) {
  const { data, change } = useAppData();
  const [view, setView] = useState<'history' | 'edit' | 'out' | 'remove'>('history');
  const [failed, setFailed] = useState(false);
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) return null;

  const events = [
    ...data.logs.filter((l) => l.kind === 'save' && l.goalId === goalId).map((l) => ({ ...l, text: `Saved ${showPounds(l.pence ?? 0)}` })),
    ...data.withdrawals.filter((w) => w.goalId === goalId).map((w) => ({ ...w, text: `Took out ${showPounds(w.pence)}` })),
  ].sort((a, b) => b.on.localeCompare(a.on) || b.at - a.at);

  const remove = async () => {
    const ok = await change((d) => removeGoal(d, goalId));
    setFailed(!ok);
    if (ok) onRemoved();
  };

  return (
    <Dialog open title={goal.name} onClose={onClose}>
      {view === 'history' && (
        <div className="stack">
          <p>You have saved <strong>{showPounds(goalSaved(data, goalId))}</strong> of {showPounds(goal.targetPence)}.</p>
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setView('out')}>Take money out</Button>
            <Button variant="ghost" onClick={() => setView('edit')}>Edit</Button>
            <Button variant="ghost" onClick={() => setView('remove')}>Remove</Button>
          </div>
          {events.length > 0 && (
            <ul aria-label="History">
              {events.map((e) => <li key={e.id} className={styles.line}><span>{e.text}</span><span className="small quiet">{showDay(e.on)}</span></li>)}
            </ul>
          )}
        </div>
      )}
      {view === 'out' && <TakeOutForm goalId={goalId} onTakenOut={onTakenOut} />}
      {view === 'edit' && (
        <GoalForm
          initial={goal}
          onSave={async (values) => {
            const ok = await change((d) => editGoal(d, goalId, values));
            if (ok) onClose();
            return ok;
          }}
        />
      )}
      {view === 'remove' && (
        <div className="stack">
          <p>Remove {goal.name}? The days you logged stay on your sheet.</p>
          {failed && <SaveProblem />}
          <Button variant="ink" wide onClick={() => void remove()}>Yes, remove it</Button>
          <Button variant="ghost" wide onClick={() => setView('history')}>Keep it</Button>
        </div>
      )}
    </Dialog>
  );
}
