'use client';

import { useState } from 'react';
import { editPounds } from '@/domain/money';
import type { Debt } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Field, SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';

type Values = Pick<Debt, 'name' | 'startPence' | 'owedPence'>;
type Props = { onSave: (values: Values) => Promise<boolean>; initial?: Values };

/** Adds a debt, or edits one. When editing, the balance has its own screen. */
export function DebtForm({ onSave, initial }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [owed, setOwed] = useState('');
  const [start, setStart] = useState(initial ? editPounds(initial.startPence) : '');
  const { errors, failed, busy, submit } = useSaveForm();

  const check = () => {
    const owedNow = initial ? { pence: initial.owedPence } : readMoney(owed);
    const atStart = readMoney(start, initial ? {} : { whenEmpty: owedNow.pence ?? 0 });
    return {
      errors: { name: name.trim() ? undefined : 'Give it a name you will recognise.', owed: owedNow.error, start: atStart.error },
      save: () => onSave({ name: name.trim(), owedPence: owedNow.pence!, startPence: atStart.pence! }),
    };
  };

  return (
    <form className="stack" noValidate onSubmit={submit(check)}>
      <Field label="Name" name="name" value={name} onChange={setName} error={errors.name} hint="Like credit card, or car loan" />
      {!initial && <MoneyField label="What do you owe now?" name="owed" value={owed} onChange={setOwed} error={errors.owed} />}
      <MoneyField
        label={initial ? 'What did you owe when you started?' : 'What did you owe when you started? (optional)'}
        name="start"
        value={start}
        onChange={setStart}
        error={errors.start}
        hint={initial ? undefined : 'So what you have already paid can count'}
      />
      {failed && <SaveProblem />}
      <Button type="submit" wide disabled={busy}>Save</Button>
    </form>
  );
}
