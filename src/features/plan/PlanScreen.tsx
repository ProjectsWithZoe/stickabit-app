'use client';

import { useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { removeWithdrawal, restoreGoal, setPlan } from '@/domain/actions';
import { showPounds } from '@/domain/money';
import { activeGoals, goalSaved, leftOver, planLines, planTotals } from '@/domain/totals';
import type { AppData, PlanLine } from '@/domain/types';
import { AddDialog } from '@/features/welcome/AddDialog';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Progress } from '@/ui/Progress';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { StorageBlocked } from '@/ui/StorageBlocked';
import { GoalDialog } from './GoalDialog';
import styles from './plan.module.css';
import { PlanForm } from './PlanForm';

/** A renamed debt or goal shows its new name here too. */
function nameOf(data: AppData, line: PlanLine) {
  const item = line.group === 'debt' ? data.debts.find((d) => d.id === line.id) : line.group === 'saving' ? data.goals.find((g) => g.id === line.id) : undefined;
  return item?.name ?? line.label;
}

function PlanCards({ data }: { data: AppData }) {
  const { living, debt, saving } = planTotals(data);
  const left = leftOver(data);
  const lines = (group: PlanLine['group']) => planLines(data).filter((l) => l.group === group);
  const listed = (group: PlanLine['group']) => lines(group).map((l) => `${nameOf(data, l)} ${showPounds(l.pence)}`).join(', ');
  return (
    <section aria-label="This month" className={styles.cards}>
      <Card tone={left < 0 ? 'sky' : 'lime'} tilt={-1}>
        <p className={styles.huge}>{showPounds(Math.abs(left))}</p>{' '}
        <p>{left < 0 ? 'more goes out than comes in' : 'left over'}</p>
      </Card>
      {living > 0 && (
        <Card tone="ink" tilt={1}>
          <div className={styles.livingTop}><strong>Living costs</strong><span>{showPounds(living)}</span></div>
          <ul>{lines('living').map((l) => <li key={l.id} className={styles.line}><span>{l.label}</span><strong>{showPounds(l.pence)}</strong></li>)}</ul>
        </Card>
      )}
      {debt + saving > 0 && (
        <div className={styles.pair}>
          {debt > 0 && <Card tone="pink" tilt={-1.5}><strong>Paying off debt</strong><p className={styles.mid}>{showPounds(debt)}</p><p>{listed('debt')}</p></Card>}
          {saving > 0 && <Card tone="white" tilt={1.5}><strong>Saving</strong><p className={styles.mid}>{showPounds(saving)}</p><p>{listed('saving')}</p></Card>}
        </div>
      )}
    </section>
  );
}

type Open = { what: 'form' } | { what: 'add' } | { what: 'goal'; id: string };
type Undo = { what: 'removed'; goalId: string } | { what: 'out'; id: string };

export function PlanScreen() {
  const { status, data, change } = useAppData();
  const [open, setOpen] = useState<Open | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [failed, setFailed] = useState(false);
  const close = () => setOpen(null);

  if (status === 'loading') return <ScreenHeader title="Your month" />;
  if (status === 'unavailable') return <StorageBlocked title="Your month" />;

  const goals = activeGoals(data);
  const undoWords = () => {
    if (undo?.what === 'removed') return `${data.goals.find((g) => g.id === undo.goalId)?.name} is removed.`;
    const out = data.withdrawals.find((w) => w.id === undo?.id);
    const goal = data.goals.find((g) => g.id === out?.goalId);
    return out && goal ? `${showPounds(out.pence)} taken out. ${goal.name} has ${showPounds(goalSaved(data, goal.id))}.` : '';
  };
  const takeBack = async (last: Undo) => {
    const ok = await change((d) => (last.what === 'removed' ? restoreGoal(d, last.goalId) : removeWithdrawal(d, last.id)));
    setFailed(!ok);
    if (ok) setUndo(null);
  };

  return (
    <>
      <ScreenHeader title="Your month">
        <p>{data.plan ? `${showPounds(data.plan.incomePence)} comes in. Here’s where it goes.` : 'See what is left after bills, debt and saving.'}</p>
      </ScreenHeader>
      {data.plan && <PlanCards data={data} />}
      {undo && <Notice text={undoWords()} onUndo={() => void takeBack(undo)} />}
      {failed && <div className="section"><SaveProblem /></div>}

      {goals.length > 0 && (
        <section className={styles.goals}>
          <h2>Saving for</h2>
          <ul>
            {goals.map((g) => {
              const saved = goalSaved(data, g.id);
              const words = `${showPounds(saved)} of ${showPounds(g.targetPence)}`;
              return (
                <li key={g.id} className={styles.goal}>
                  <button type="button" className={styles.goalButton} onClick={() => setOpen({ what: 'goal', id: g.id })}><span>{g.name}</span> <span>{words}</span></button>
                  <Progress value={saved} max={g.targetPence} label={`${g.name}, ${words}`} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className={styles.end}>
        <Button wide onClick={() => setOpen({ what: 'form' })}>{data.plan ? 'Change my numbers' : 'Add my numbers'}</Button>
        <Button variant="ghost" wide onClick={() => setOpen({ what: 'add' })}>Add a savings goal</Button>
        <p className="small quiet">This tab is optional. Today works without it.</p>
      </div>

      {open?.what === 'form' && (
        <Dialog open title="Your numbers" onClose={close}>
          <PlanForm
            data={data}
            onSave={async (plan) => {
              const ok = await change((d) => setPlan(d, plan));
              if (ok) close();
              return ok;
            }}
          />
        </Dialog>
      )}
      {open?.what === 'add' && <AddDialog kind="goal" onClose={close} />}
      {open?.what === 'goal' && (
        <GoalDialog
          goalId={open.id}
          onClose={close}
          onTakenOut={(id) => { setUndo({ what: 'out', id }); close(); }}
          onRemoved={() => { setUndo({ what: 'removed', goalId: open.id }); close(); }}
        />
      )}
    </>
  );
}
