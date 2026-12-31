import { addDays, monthGrid, monthName, showDay } from '@/domain/days';
import { daysLogged, stickerFor } from '@/domain/totals';
import type { AppData, DayKey } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Sticker } from '@/ui/Sticker';
import styles from './today.module.css';
import { LABELS, lower } from './words';

const TILTS = [-6, 4, 0, 5, -3, 2, -5];
type Props = { data: AppData; today: DayKey; month: DayKey; onMonth: (day: DayKey) => void; onDay: (day: DayKey) => void };

/** `month` is any day in the month to show. */
export function MonthSheet({ data, today, month, onMonth, onDay }: Props) {
  const days = monthGrid(month);
  const before = addDays(days[0]!, -1);
  const after = addDays(days.at(-1)!, 1);
  const count = daysLogged(data, month);
  return (
    <section aria-label={`${monthName(month)} stickers`} className={styles.sheet}>
      <ul className={styles.grid}>
        {days.map((day, i) => {
          const number = i + 1;
          if (day > today) return <li key={day} className={styles.day}>{number}</li>;
          const kind = stickerFor(data, day);
          const name = [showDay(day), day === today && 'today', kind && lower(LABELS[kind])].filter(Boolean).join(', ');
          return (
            <li key={day}>
              <button type="button" className={`${styles.day} ${day === today && kind ? styles.isToday : ''}`} aria-label={name} onClick={() => onDay(day)}>
                {kind ? <Sticker kind={kind} size={42} tilt={TILTS[i % TILTS.length]} /> : day === today ? <span className={styles.ring}>{number}</span> : number}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.under}>
        <p className="small quiet">{count} {count === 1 ? 'day' : 'days'} logged</p>
        <div>
          <Button variant="text" onClick={() => onMonth(before)}>See {monthName(before)}</Button>
          {after <= today && <Button variant="text" onClick={() => onMonth(after)}>See {monthName(after)}</Button>}
        </div>
      </div>
    </section>
  );
}
