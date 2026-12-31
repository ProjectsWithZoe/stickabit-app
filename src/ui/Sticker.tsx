import type { StickerKind } from '@/domain/types';
import { Icon } from './icons';
import styles from './Sticker.module.css';

type Props = { kind: StickerKind; size: number; label?: string; tilt?: number };

export function Sticker({ kind, size, label, tilt = 0 }: Props) {
  const edge = Math.max(3, Math.round(size * 0.057));
  return (
    <span
      className={`${styles.sticker} ${styles[kind]}`}
      style={{ width: size, height: size, borderWidth: edge, '--drop': `${Math.max(2, Math.round(size * 0.043))}px`, '--tilt': `${tilt}deg` } as React.CSSProperties}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <Icon name={kind} size={Math.round(size * 0.52)} />
    </span>
  );
}
