import { useId } from 'react';
import styles from './Field.module.css';

type Props = { label: string; name: string; value: string; onChange: (value: string) => void; error?: string; hint?: string; type?: 'text' | 'date'; max?: string; money?: boolean; hideLabel?: boolean };

export function Field({ label, name, value, onChange, error, hint, type = 'text', max, money, hideLabel }: Props) {
  const id = useId();
  const about = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : undefined}>{label}</label>
      {hint && <p id={`${id}-hint`} className={styles.hint}>{hint}</p>}
      <div className={styles.box}>
        {money && <span aria-hidden="true" className={styles.pound}>£</span>}
        <input
          id={id}
          name={name}
          type={type}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${styles.input} ${money ? styles.money : ''}`}
          inputMode={money ? 'decimal' : undefined}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={about}
        />
      </div>
      {error && <p id={`${id}-error`} className={styles.error}>{error}</p>}
    </div>
  );
}

export const SAVE_PROBLEM = 'That did not save. Your browser may be blocking storage.';

export function SaveProblem() {
  return <p role="alert" className={styles.problem}>{SAVE_PROBLEM}</p>;
}
