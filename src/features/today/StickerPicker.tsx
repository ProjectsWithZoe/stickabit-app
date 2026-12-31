import { Sticker } from '@/ui/Sticker';
import styles from './today.module.css';
import { LABELS, type PickKind } from './words';

const TILTS: Record<PickKind, number> = { pay: -5, save: 4, skip: -3, hard: 5 };

export function StickerPicker({ hasDebts, onPick }: { hasDebts: boolean; onPick: (kind: PickKind) => void }) {
  const kinds: PickKind[] = hasDebts ? ['pay', 'save', 'skip', 'hard'] : ['save', 'skip', 'hard'];
  return (
    <div className={styles.choices}>
      {kinds.map((kind) => (
        <button key={kind} type="button" className={styles.choice} onClick={() => onPick(kind)}>
          <Sticker kind={kind} size={70} tilt={TILTS[kind]} />
          <span>{LABELS[kind]}</span>
        </button>
      ))}
    </div>
  );
}
