import { useLayoutEffect, useRef } from 'react';

/** Opens a dialog as a modal. Closing before the element goes lets the browser give focus back. */
export function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);
  return ref;
}
