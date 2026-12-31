import { Button } from './Button';
import styles from './Notice.module.css';

export function Notice({ text, onUndo }: { text: string; onUndo: () => void }) {
  return (
    <div role="status" className={styles.notice}>
      <span>{text}</span>
      <Button variant="text" onClick={onUndo}>Undo</Button>
    </div>
  );
}
