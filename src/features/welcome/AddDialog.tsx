'use client';

import { useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { addDebt, addGoal } from '@/domain/actions';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { DebtForm } from './DebtForm';
import { GoalForm } from './GoalForm';

type Kind = 'debt' | 'goal';
type Props = { kind?: Kind; onClose: () => void };

const titles = { debt: 'Add a debt', goal: 'Add a savings goal' };

export function AddDialog({ kind: first, onClose }: Props) {
  const { change } = useAppData();
  const [kind, setKind] = useState<Kind | undefined>(first);
  const done = (saved: boolean) => {
    if (saved) onClose();
    return saved;
  };
  return (
    <Dialog open title={kind ? titles[kind] : 'What do you want to add?'} onClose={onClose}>
      {!kind && (
        <div className="stack">
          <Button variant="ghost" wide onClick={() => setKind('debt')}>A debt</Button>
          <Button variant="ghost" wide onClick={() => setKind('goal')}>A savings goal</Button>
        </div>
      )}
      {kind === 'debt' && <DebtForm onSave={async (v) => done(await change((d, now) => addDebt(d, { ...v, createdOn: now.today, createdAt: now.at })))} />}
      {kind === 'goal' && <GoalForm onSave={async (v) => done(await change((d) => addGoal(d, v)))} />}
    </Dialog>
  );
}
