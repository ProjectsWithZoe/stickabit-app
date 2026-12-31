'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { addLog, newId, removeLog, restoreDebt, tickStep } from '@/domain/actions';
import { addDays, monthGrid, monthName } from '@/domain/days';
import { activeDebts, activeGoals } from '@/domain/totals';
import type { DayKey, Log } from '@/domain/types';
import { BackupReminder } from '@/features/settings/BackupReminder';
import { AddDialog } from '@/features/welcome/AddDialog';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { DayLogs } from './DayLogs';
import { DebtHistory, type DebtView } from './DebtHistory';
import { DebtList } from './DebtList';
import { LoggedScreen } from './LoggedScreen';
import { LogForm, type Amount } from './LogForm';
import { MonthSheet } from './MonthSheet';
import { StepCard } from './StepCard';
import { StickerPicker } from './StickerPicker';
import styles from './today.module.css';
import { Totals } from './Totals';
import type { PickKind } from './words';

/** `on` is only set for an earlier day. Without it a log belongs to the moment it is saved. */
type Open =
  | { what: 'amount'; kind: 'pay' | 'save'; on?: DayKey }
  | { what: 'day'; on: DayKey }
  | { what: 'debt'; id: string; view: DebtView }
  | { what: 'add'; kind?: 'debt' | 'goal' }
  | { what: 'no-goal' }
  | { what: 'logged'; log: Log };

export function Today() {
  const { data, space, today, change } = useAppData();
  const [open, setOpen] = useState<Open | null>(null);
  // Sample stickers are all in the past, so in a month's first days they sit on the page before.
  const [month, setMonth] = useState<DayKey | null>(() => (space === 'sample' && today.slice(8) <= '07' ? addDays(monthGrid(today)[0]!, -1) : null));
  const [removedDebt, setRemovedDebt] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  // Stays true from the tap until the closing screen is gone, so a second quick tap cannot log again.
  const saving = useRef(false);
  const close = () => { saving.current = false; setOpen(null); };
  const shown = month ?? today;
  const showLogged = (made: Log) => {
    setMonth(made.on.slice(0, 7) === today.slice(0, 7) ? null : made.on);
    setOpen({ what: 'logged', log: made });
  };

  const log = async (kind: PickKind, on?: DayKey, amount?: Amount) => {
    if (saving.current) return true;
    saving.current = true;
    const id = newId();
    let made: Log | undefined;
    const ok = await change((d, now) => {
      made = { id, kind, on: on ?? now.today, at: now.at, ...amount };
      return addLog(d, made, now.today);
    });
    if (ok && made) showLogged(made);
    else saving.current = false;
    return ok;
  };

  const pick = async (kind: PickKind, on?: DayKey) => {
    if (open && open.what !== 'day') return; // a second quick tap
    setFailed(false);
    if (kind === 'save' && !activeGoals(data).length) return setOpen({ what: 'no-goal' });
    if (kind === 'pay' || kind === 'save') return setOpen({ what: 'amount', kind, on });
    const ok = await log(kind, on);
    if (!ok) {
      close();
      setFailed(true);
    }
  };

  const tick = async () => {
    if (saving.current) return;
    saving.current = true;
    const id = newId();
    let made: Log | undefined;
    const ok = await change((d, now) => {
      const next = tickStep(d, { id, on: now.today, at: now.at });
      made = next.logs.find((l) => l.id === id);
      return next;
    });
    setFailed(!ok);
    if (ok && made) showLogged(made);
    else saving.current = false;
  };

  const putDebtBack = async (id: string) => {
    const ok = await change((d) => restoreDebt(d, id));
    setFailed(!ok);
    if (ok) setRemovedDebt(null);
  };

  return (
    <>
      <ScreenHeader title={monthName(shown)} />
      <MonthSheet data={data} today={today} month={shown} onMonth={(day) => setMonth(day.slice(0, 7) === today.slice(0, 7) ? null : day)} onDay={(on) => setOpen({ what: 'day', on })} />

      <StepCard data={data} today={today} onTick={() => void tick()} />
      <section className={styles.pick}>
        <h2>Pick today’s sticker</h2>
        <StickerPicker hasDebts={activeDebts(data).length > 0} onPick={(kind) => void pick(kind)} />
      </section>
      {failed && <div className="section"><SaveProblem /></div>}
      {removedDebt && (
        <Notice text={`${data.debts.find((d) => d.id === removedDebt)?.name} is removed.`} onUndo={() => void putDebtBack(removedDebt)} />
      )}

      <BackupReminder />
      <Totals data={data} />
      <DebtList data={data} today={today} onOpen={(id, view) => setOpen({ what: 'debt', id, view })} />
      <div className="section"><Button variant="ghost" wide onClick={() => setOpen({ what: 'add' })}>Add a debt or savings goal</Button></div>
      {data.logs.length === 0 && (
        <p className="section small quiet">Saved on this device only. Add this app to your home screen to find it again.</p>
      )}

      <p className="section"><Link href="/settings" className={styles.settings}>Settings and backups</Link></p>

      {open?.what === 'amount' && <LogForm kind={open.kind} data={data} day={open.on ?? today} onSave={(amount) => log(open.kind, open.on, amount)} onClose={close} />}
      {open?.what === 'day' && <DayLogs day={open.on} onPick={(kind) => void pick(kind, open.on === today ? undefined : open.on)} onClose={close} />}
      {open?.what === 'debt' && <DebtHistory debtId={open.id} view={open.view} onClose={close} onRemoved={() => { setRemovedDebt(open.id); close(); }} />}
      {open?.what === 'add' && <AddDialog kind={open.kind} onClose={close} />}
      {open?.what === 'no-goal' && (
        <Dialog open title="Saved something" onClose={close}>
          <div className="stack">
            <p>Add what you are saving for, then log it there.</p>
            <Button wide onClick={() => setOpen({ what: 'add', kind: 'goal' })}>Add a savings goal</Button>
          </div>
        </Dialog>
      )}
      {open?.what === 'logged' && (
        <LoggedScreen
          log={open.log}
          onClose={close}
          onUndo={async () => {
            const ok = await change((d) => removeLog(d, open.log.id));
            if (ok) close();
            return ok;
          }}
        />
      )}
    </>
  );
}
