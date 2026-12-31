'use client';

import { useEffect, useId, useRef } from 'react';
import { Button } from './Button';
import styles from './Dialog.module.css';

type Props = { open: boolean; title: string; onClose: () => void; children: React.ReactNode };

/** A modal sheet. The browser traps focus and gives it back on closing. */
export function Dialog({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={ref} className={styles.sheet} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className={styles.head}>
        <h2 id={titleId}>{title}</h2>
        <Button variant="ghost" onClick={onClose}>Close</Button>
      </div>
      {children}
    </dialog>
  );
}
