import styles from './Progress.module.css';

type Props = { value: number; max: number; label: string };

export function Progress({ value, max, label }: Props) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div className={styles.track} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, value))} aria-valuetext={label}>
      <div className={styles.fill} style={{ width: `${share * 100}%` }} />
    </div>
  );
}
