import styles from './Card.module.css';

export type Tone = 'lime' | 'ink' | 'pink' | 'white' | 'sky' | 'blush';
type Props = { tone: Tone; tilt?: number; as?: 'div' | 'section' | 'li' | 'article'; className?: string; children: React.ReactNode };

export function Card({ tone, tilt = 0, as: Tag = 'div', className = '', children }: Props) {
  return (
    <Tag className={`${styles.card} ${styles[tone]} ${className}`} style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}
