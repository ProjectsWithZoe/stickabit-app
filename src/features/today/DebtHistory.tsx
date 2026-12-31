'use client';

import { useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { editDebt, removeDebt, updateBalance } from '@/domain/actions';
import { showDay } from '@/domain/days';
import { showPounds } from '@/domain/money';
import { debtBalance } from '@/domain/totals';
import { DebtForm } from '@/features/welcome/DebtForm';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';
import styles from './today.module.css';

export type DebtView = 'history' | 'edit' | 'balance' | 'remove';
type Props = { debtId: string; view?: DebtView; onRemoved: () => void; onClose: () => void };

function BalanceForm({ debtId, onDone }: { debtId: string; onDone: () => void }) {
  const { change } = useAppData();
  const [amount, setAmount] = useState('');
  const { errors, failed, busy, submit } = useSaveForm();
  const check = () => {
    const read = readMoney(amount);
    return {
      errors: { amount: read.error },
      save: async () => {
        const ok = await change((d, now) => updateBalance(d, { debtId, pence: read.pence!, on: now.today, at: now.at }));
        if (ok) onDone();
        return ok;
      },
    };
  };
  return (
    <form className="stack" noValidate onSubmit={submit(check)}>
      <MoneyField label="What does your statement say you owe?" name="amount" value={amount} onChange={setAmount} error={errors.amount} />
      {failed && <SaveProblem />}
      <Button type="submit" wide disabled={busy}>Save</Button>
    </form>
  );
}

export function DebtHistory({ debtId, view: first = 'history', onRemoved, onClose }: Props) {
  const { data, change } = useAppData();
  const [view, setView] = useState<DebtView>(first);
  const [failed, setFailed] = useState(false);
  const debt = data.debts.find((d) => d.id === debtId);
  if (!debt) return null;

  const events = [
    ...data.logs.filter((l) => l.kind === 'pay' && l.debtId === debtId).map((l) => ({ ...l, text: `Paid ${showPounds(l.pence ?? 0)}` })),
    ...data.updates.filter((u) => u.debtId === debtId).map((u) => ({ ...u, text: `Balance set to ${showPounds(u.pence)}` })),
    { id: 'added', on: debt.createdOn, at: debt.createdAt, text: `Added, owing ${showPounds(debt.owedPence)}` },
  ].sort((a, b) => b.on.localeCompare(a.on) || b.at - a.at);

  const remove = async () => {
    const ok = await change((d) => removeDebt(d, debtId));
    setFailed(!ok);
    if (ok) onRemoved();
  };

  return (
    <Dialog open title={debt.name} onClose={onClose}>
      {view === 'history' && (
        <div className="stack">
          <p>You owe <strong>{showPounds(debtBalance(data, debtId))}</strong>. You started at {showPounds(debt.startPence)}.</p>
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setView('balance')}>Update balance</Button>
            <Button variant="ghost" onClick={() => setView('edit')}>Edit</Button>
            <Button variant="ghost" onClick={() => setView('remove')}>Remove</Button>
          </div>
          <ul aria-label="History">
            {events.map((e) => <li key={e.id} className={styles.row}><span>{e.text}</span><span className="small quiet">{showDay(e.on)}</span></li>)}
          </ul>
        </div>
      )}
      {view === 'balance' && <BalanceForm debtId={debtId} onDone={onClose} />}
      {view === 'edit' && (
        <DebtForm
          initial={debt}
          onSave={async ({ name, startPence }) => {
            const ok = await change((d) => editDebt(d, debtId, { name, startPence }));
            if (ok) onClose();
            return ok;
          }}
        />
      )}
      {view === 'remove' && (
        <div className="stack">
          <p>Remove {debt.name}? It leaves your totals. The days you logged stay on your sheet.</p>
          {failed && <SaveProblem />}
          <Button variant="ink" wide onClick={() => void remove()}>Yes, remove it</Button>
          <Button variant="ghost" wide onClick={() => setView('history')}>Keep it</Button>
        </div>
      )}
    </Dialog>
  );
}
