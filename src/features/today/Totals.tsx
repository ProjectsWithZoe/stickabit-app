import { showPounds } from '@/domain/money';
import { activeDebts, activeGoals, clearedTotal, goalSaved, nextMark, owedTotal, savedTotal } from '@/domain/totals';
import type { AppData } from '@/domain/types';
import { Card } from '@/ui/Card';
import styles from './today.module.css';

function clearedWords(data: AppData) {
  const mark = nextMark(data);
  if (!mark) return 'cleared. That’s all of it.';
  if (clearedTotal(data) === 0) return `cleared so far. The first mark is ${showPounds(mark.target)}`;
  return `cleared. ${showPounds(mark.toGo)} more makes ${showPounds(mark.target)}`;
}

function savedWords(data: AppData) {
  const next = activeGoals(data).find((g) => goalSaved(data, g.id) < g.targetPence);
  return next ? `saved. ${showPounds(next.targetPence - goalSaved(data, next.id))} more fills ${next.name}` : 'saved. Every goal is full.';
}

export function Totals({ data }: { data: AppData }) {
  const cleared = clearedTotal(data);
  const owed = owedTotal(data);
  return (
    <section aria-label="Totals" className={styles.block}>
      <div className={styles.totals}>
        {activeDebts(data).length > 0 && (
          <Card tone="lime" tilt={-1.5}>
            {cleared < 0
              ? <p><strong>You owe {showPounds(-cleared)} more than when you started. Balances move, and you can update yours any time.</strong></p>
              : <><p className={styles.big}>{showPounds(cleared)}</p><p>{clearedWords(data)}</p></>}
            {owed > 0 && <p className={styles.toGo}>{showPounds(owed)} to go</p>}
          </Card>
        )}
        {activeGoals(data).length > 0 && (
          <Card tone="white" tilt={1.5}>
            <p className={styles.big}>{showPounds(savedTotal(data))}</p>
            <p>{savedWords(data)}</p>
          </Card>
        )}
      </div>
    </section>
  );
}
