'use client';

import { useState } from 'react';
import { useAppData } from '@/data/useAppData';
import { addLog, removeLog } from '@/domain/actions';
import { showDay } from '@/domain/days';
import { activeDebts } from '@/domain/totals';
import type { DayKey, Log } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { StickerPicker } from './StickerPicker';
import styles from './today.module.css';
import { describeLog, lower, type PickKind } from './words';

type Props = { day: DayKey; onPick: (kind: PickKind) => void; onClose: () => void };

/** What was logged on one day, with a way to add or take away. */
export function DayLogs({ day, onPick, onClose }: Props) {
  const { data, change } = useAppData();
  const [removed, setRemoved] = useState<Log | null>(null);
  const [failed, setFailed] = useState(false);
  const logs = data.logs.filter((l) => l.on === day);

  const remove = async (log: Log) => {
    const ok = await change((d) => removeLog(d, log.id));
    setFailed(!ok);
    if (ok) setRemoved(log);
  };
  const putBack = async (log: Log) => {
    const ok = await change((d, now) => addLog(d, log, now.today));
    setFailed(!ok);
    if (ok) setRemoved(null);
  };

  return (
    <Dialog open title={showDay(day)} onClose={onClose}>
      <div className="stack">
        {logs.length > 0 && (
          <ul>
            {logs.map((log) => (
              <li key={log.id} className={styles.row}>
                <span>{describeLog(data, log)}</span>
                <Button variant="text" aria-label={`Remove ${lower(describeLog(data, log))}`} onClick={() => void remove(log)}>Remove</Button>
              </li>
            ))}
          </ul>
        )}
        {removed && (
          <div role="status" className={styles.row}>
            <span>Removed.</span>
            <Button variant="text" onClick={() => void putBack(removed)}>Undo</Button>
          </div>
        )}
        {failed && <SaveProblem />}
        <h3>Add to this day</h3>
        <StickerPicker hasDebts={activeDebts(data).length > 0} onPick={onPick} />
      </div>
    </Dialog>
  );
}
