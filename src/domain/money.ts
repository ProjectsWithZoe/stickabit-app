export type ParsedPounds = { ok: true; pence: number } | { ok: false; reason: 'empty' | 'format' | 'negative' };

const AMOUNT = /^£?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/;
const MOST = 1_000_000_000; // £10 million, in pence

export function parsePounds(text: string): ParsedPounds {
  const t = text.trim();
  if (!t) return { ok: false, reason: 'empty' };
  if (/^£?\s*[-−]|^[-−]/.test(t)) return { ok: false, reason: 'negative' };
  const m = AMOUNT.exec(t);
  if (!m) return { ok: false, reason: 'format' };
  const pence = Number(m[1]!.replaceAll(',', '')) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return pence > MOST ? { ok: false, reason: 'format' } : { ok: true, pence };
}

const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export function showPounds(pence: number): string {
  return (pence % 100 === 0 ? whole : exact).format(pence / 100);
}

/** The text to put in an amount box for a saved value. */
export function editPounds(pence: number): string {
  return pence % 100 === 0 ? String(pence / 100) : (pence / 100).toFixed(2);
}
