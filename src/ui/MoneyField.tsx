import { parsePounds } from '@/domain/money';
import { Field } from './Field';

type Props = Omit<React.ComponentProps<typeof Field>, 'type' | 'max' | 'money'>;

export function MoneyField(props: Props) {
  return <Field {...props} money />;
}

type Read = { pence: number; error?: undefined } | { pence?: undefined; error: string };

/** Reads an amount box, or says what to type instead. An empty box is only fine when `whenEmpty` is given. */
export function readMoney(text: string, { whenEmpty, aboveZero }: { whenEmpty?: number; aboveZero?: boolean } = {}): Read {
  const parsed = parsePounds(text);
  if (!parsed.ok) {
    if (parsed.reason !== 'empty') return { error: 'Type an amount in pounds, like 50 or 12.50.' };
    return whenEmpty === undefined ? { error: 'Type an amount.' } : { pence: whenEmpty };
  }
  return aboveZero && parsed.pence === 0 ? { error: 'Type an amount above £0.' } : { pence: parsed.pence };
}
