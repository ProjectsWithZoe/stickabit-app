'use client';

import { useState } from 'react';
import { showPounds } from '@/domain/money';
import { activeDebts, activeGoals, debtBalance, goalSaved, paymentCounts } from '@/domain/totals';
import type { AppData, DayKey } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';
import styles from './today.module.css';

export type Amount = { debtId?: string; goalId?: string; pence: number };
type Props = { kind: 'pay' | 'save'; data: AppData; day: DayKey; onSave: (amount: Amount) => Promise<boolean>; onClose: () => void };

/** Asks which debt or goal, and how much. */
export function LogForm({ kind, data, day, onSave, onClose }: Props) {
  const paying = kind === 'pay';
  const choices = paying
    ? activeDebts(data).map((d) => ({ id: d.id, name: d.name, note: `${showPounds(debtBalance(data, d.id))} left` }))
    : activeGoals(data).map((g) => ({ id: g.id, name: g.name, note: `${showPounds(goalSaved(data, g.id))} saved` }));
  const [target, setTarget] = useState(choices.length === 1 ? choices[0]!.id : '');
  const [amount, setAmount] = useState('');
  const [tooMuch, setTooMuch] = useState(false);
  const { errors, failed, busy, submit } = useSaveForm();

  const check = () => {
    const read = readMoney(amount, { aboveZero: true });
    return {
      errors: { target: target ? undefined : paying ? 'Choose a debt.' : 'Choose a goal.', amount: read.error },
      save: async () => {
        const pence = read.pence!;
        const over = paying && pence > debtBalance(data, target) && paymentCounts(data, { debtId: target, on: day, at: Date.now() });
        if (over && !tooMuch) {
          setTooMuch(true);
          return true;
        }
        return onSave(paying ? { debtId: target, pence } : { goalId: target, pence });
      },
    };
  };
  const edit = <T,>(set: (value: T) => void) => (value: T) => { set(value); setTooMuch(false); };

  return (
    <Dialog open title={paying ? 'Paid some debt' : 'Saved something'} onClose={onClose}>
      <form className="stack" noValidate onSubmit={submit(check)}>
        {choices.length > 1 && (
          <fieldset className={styles.radios} aria-describedby={errors.target ? 'target-error' : undefined}>
            <legend>{paying ? 'Which debt?' : 'Which goal?'}</legend>
            {choices.map((c) => (
              <label key={c.id} className={styles.radio}>
                <input type="radio" name="target" value={c.id} checked={target === c.id} onChange={() => edit(setTarget)(c.id)} />
                <span>{c.name}, {c.note}</span>
              </label>
            ))}
            {errors.target && <p id="target-error" role="alert">{errors.target}</p>}
          </fieldset>
        )}
        {choices.length === 1 && <p><strong>{choices[0]!.name}</strong>, {choices[0]!.note}</p>}
        <MoneyField label="How much?" name="amount" value={amount} onChange={edit(setAmount)} error={errors.amount} />
        {failed && <SaveProblem />}
        {tooMuch && <p role="alert"><strong>That is more than you owe on this debt. Save it anyway?</strong></p>}
        <Button type="submit" wide disabled={busy}>{tooMuch ? 'Save it anyway' : 'Save'}</Button>
      </form>
    </Dialog>
  );
}
