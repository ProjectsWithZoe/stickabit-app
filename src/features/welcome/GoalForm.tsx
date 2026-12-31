'use client';

import { useState } from 'react';
import { editPounds } from '@/domain/money';
import type { Goal } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Field, SaveProblem } from '@/ui/Field';
import { MoneyField, readMoney } from '@/ui/MoneyField';
import { useSaveForm } from '@/ui/useSaveForm';

type Values = Pick<Goal, 'name' | 'targetPence' | 'startSavedPence'>;
type Props = { onSave: (values: Values) => Promise<boolean>; initial?: Values };

export function GoalForm({ onSave, initial }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [target, setTarget] = useState(initial ? editPounds(initial.targetPence) : '');
  const [saved, setSaved] = useState(initial ? editPounds(initial.startSavedPence) : '');
  const { errors, failed, busy, submit } = useSaveForm();

  const check = () => {
    const aim = readMoney(target, { aboveZero: true });
    const already = readMoney(saved, { whenEmpty: 0 });
    return {
      errors: { name: name.trim() ? undefined : 'Give it a name you will recognise.', target: aim.error, saved: already.error },
      save: () => onSave({ name: name.trim(), targetPence: aim.pence!, startSavedPence: already.pence! }),
    };
  };

  return (
    <form className="stack" noValidate onSubmit={submit(check)}>
      <Field label="Name" name="name" value={name} onChange={setName} error={errors.name} hint="Like rainy day, or family trip" />
      <MoneyField label="How much are you aiming for?" name="target" value={target} onChange={setTarget} error={errors.target} />
      <MoneyField label={initial ? 'Saved before you started here' : 'Saved so far (optional)'} name="saved" value={saved} onChange={setSaved} error={errors.saved} />
      {failed && <SaveProblem />}
      <Button type="submit" wide disabled={busy}>Save</Button>
    </form>
  );
}
