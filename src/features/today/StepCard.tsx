import { STEPS } from '@/content/steps';
import type { AppData, DayKey } from '@/domain/types';
import styles from './today.module.css';

/** Today's chosen step. One that was not ticked is simply gone the next day. */
export function StepCard({ data, today, onTick }: { data: AppData; today: DayKey; onTick: () => void }) {
  const { step } = data;
  const label = STEPS.find((s) => s.id === step?.id)?.label;
  if (!step || step.on !== today || step.done || !label) return null;
  return (
    <section aria-labelledby="step" className={styles.block}>
      <h2 id="step">Your small step</h2>
      <label className={styles.radio}>
        <input type="checkbox" checked={false} onChange={onTick} />
        <span>{label}</span>
      </label>
    </section>
  );
}
