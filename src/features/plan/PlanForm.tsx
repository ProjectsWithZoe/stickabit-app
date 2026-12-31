'use client';

import { useState } from 'react';
import { newId } from '@/domain/actions';
import { editPounds } from '@/domain/money';
import { activeDebts, activeGoals } from '@/domain/totals';
import type { AppData, Plan, PlanLine } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Field, SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';
import styles from './plan.module.css';

type Row = { id: string; label: string; amount: string };
type Props = { data: AppData; onSave: (plan: Plan) => Promise<boolean> };

const FIRST_COSTS = ['Rent', 'Food', 'Bills', 'Travel'];
const show = (pence: number | undefined) => (pence ? editPounds(pence) : '');

export function PlanForm({ data, onSave }: Props) {
  const { plan } = data;
  const [income, setIncome] = useState(show(plan?.incomePence));
  const [costs, setCosts] = useState<Row[]>(() =>
    plan
      ? plan.lines.filter((l) => l.group === 'living').map((l) => ({ id: l.id, label: l.label, amount: show(l.pence) }))
      : FIRST_COSTS.map((label) => ({ id: newId(), label, amount: '' })),
  );
  const planned = (group: PlanLine['group'], items: { id: string; name: string }[]): Row[] =>
    items.map((x) => ({ id: x.id, label: x.name, amount: show(plan?.lines.find((l) => l.group === group && l.id === x.id)?.pence) }));
  const [debts, setDebts] = useState(() => planned('debt', activeDebts(data)));
  const [goals, setGoals] = useState(() => planned('saving', activeGoals(data)));
  const { errors, failed, busy, submit } = useSaveForm();

  const check = () => {
    const found: Record<string, string | undefined> = {};
    const comesIn = readMoney(income, { whenEmpty: 0 });
    found.income = comesIn.error;
    const read = (group: PlanLine['group'], rows: Row[]) =>
      rows.flatMap((row): PlanLine[] => {
        const amount = readMoney(row.amount, { whenEmpty: 0 });
        if (group === 'living' && !row.label.trim() && row.amount.trim()) found[`${row.id}-name`] = 'Give this cost a name.';
        found[row.id] = amount.error;
        return amount.pence ? [{ id: row.id, group, label: row.label.trim(), pence: amount.pence }] : [];
      });
    const lines = [...read('living', costs), ...read('debt', debts), ...read('saving', goals)];
    return { errors: found, save: () => onSave({ incomePence: comesIn.pence!, lines }) };
  };

  const setRow = (set: typeof setCosts, id: string, patch: Partial<Row>) => set((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const amounts = (title: string, rows: Row[], set: typeof setCosts) => rows.length > 0 && (
    <>
      <h3>{title}</h3>
      {rows.map((r) => <MoneyField key={r.id} label={r.label} name={r.id} value={r.amount} onChange={(amount) => setRow(set, r.id, { amount })} error={errors[r.id]} />)}
    </>
  );

  return (
    <form className={`stack ${styles.form}`} noValidate onSubmit={submit(check)}>
      <p>Leave anything blank. These numbers never change your balances.</p>
      <MoneyField label="What comes in each month?" name="income" value={income} onChange={setIncome} error={errors.income} />
      <h3>Living costs</h3>
      {costs.map((row, i) => (
        <div key={row.id} className={styles.cost}>
          <Field label={`Cost ${i + 1}`} hideLabel name={`${row.id}-name`} value={row.label} onChange={(label) => setRow(setCosts, row.id, { label })} error={errors[`${row.id}-name`]} />
          <MoneyField label={`Amount for ${row.label.trim() || `cost ${i + 1}`}`} hideLabel name={row.id} value={row.amount} onChange={(amount) => setRow(setCosts, row.id, { amount })} error={errors[row.id]} />
        </div>
      ))}
      <Button variant="ghost" onClick={() => setCosts((rows) => [...rows, { id: newId(), label: '', amount: '' }])}>Add another cost</Button>
      {amounts('Paying off debt', debts, setDebts)}
      {amounts('Saving', goals, setGoals)}
      {failed && <SaveProblem />}
      <Button type="submit" wide disabled={busy}>Save</Button>
    </form>
  );
}
