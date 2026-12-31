import { useState } from 'react';

type Errors = Record<string, string | undefined>;

/** Shows field errors, moves to the first one, and keeps the typed words if saving fails. */
export function useSaveForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = (check: () => { errors: Errors; save: () => Promise<boolean> }) => async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const result = check();
    setErrors(result.errors);
    setFailed(false);
    const first = Object.keys(result.errors).find((k) => result.errors[k]);
    if (first) {
      const found = form.elements.namedItem(first);
      const field = found instanceof RadioNodeList ? found[0] : found;
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    setBusy(true);
    const saved = await result.save();
    setBusy(false);
    setFailed(!saved);
  };

  return { errors, failed, busy, submit };
}
