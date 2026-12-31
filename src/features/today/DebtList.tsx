import { showPounds } from '@/domain/money';
import { activeDebts, debtBalance, staleDebts } from '@/domain/totals';
import type { AppData, DayKey } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Progress } from '@/ui/Progress';
import type { DebtView } from './DebtHistory';
import styles from './today.module.css';

type Props = { data: AppData; today: DayKey; onOpen: (id: string, view: DebtView) => void };

export function DebtList({ data, today, onOpen }: Props) {
  const debts = activeDebts(data);
  const stale = new Set(staleDebts(data, today).map((d) => d.id));
  if (!debts.length) return null;
  return (
    <section className={styles.block}>
      <h2>Your debts</h2>
      <ul>
        {debts.map((debt) => {
          const left = debtBalance(data, debt.id);
          const words = left === 0 ? 'Cleared' : `${showPounds(left)} left`;
          return (
            <li key={debt.id} className={styles.debt}>
              <button type="button" className={styles.debtButton} onClick={() => onOpen(debt.id, 'history')}>
                <span className={styles.debtLine}><span>{debt.name}</span> <span>{words}</span></span>
              </button>
              <Progress value={debt.startPence - left} max={debt.startPence} label={`${debt.name}, ${words} of ${showPounds(debt.startPence)}`} />
              {stale.has(debt.id) && (
                <div className={styles.stale}>
                  <p className="small">Does this still match your statement?</p>
                  <Button variant="text" onClick={() => onOpen(debt.id, 'balance')}>Update balance</Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
