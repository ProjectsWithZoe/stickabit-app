import type { Snapshot, Story } from '@/content/schema';
import styles from './stories.module.css';

const COUNTRY = { US: 'United States', other: 'Outside the UK and US' };
const TAX = { before: ' before tax', after: ' after tax', unknown: '' };

function show(amount: number, currency: Snapshot['currency']) {
  return new Intl.NumberFormat('en-GB', {
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    ...(currency === 'other' ? {} : { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }),
  }).format(amount);
}

/** The story's money facts. A row nobody gave a value for is left out. */
export function AtAGlance({ story: { country, snapshot: s } }: { story: Story }) {
  const money = (n: number) => show(n, s.currency);
  const join = (name: string, parts: (string | null)[]) => {
    const known = parts.filter((p) => p !== null);
    return known.length ? `${name}: ${known.join(', ')}` : name;
  };
  const rows: [string, string[]][] = [
    ['Household', s.household ? [s.household] : []],
    ['Work', s.work ? [s.work] : []],
    ['Income', s.income ? [`${money(s.income.amount)} a ${s.income.period}${TAX[s.income.tax]}`] : []],
    ['Debts', s.debts.map((d) => {
      const rate = d.ratePercent === null ? null : `${d.ratePercent}%`;
      return join(d.type, [d.amount === null ? rate : `${money(d.amount)}${rate ? ` at ${rate}` : ''}`, d.monthlyPayment === null ? null : `${money(d.monthlyPayment)} a month`]);
    })],
    ['Savings', s.savings === null ? [] : [s.savings === 0 ? 'None' : money(s.savings)]],
    ['Goals', s.goals.map((g) => join(g.name, [g.amount === null ? null : money(g.amount), g.by && (g.amount === null ? g.by : g.by.charAt(0).toLowerCase() + g.by.slice(1))]))],
    ['Monthly costs', s.outgoings.map((o) => `${o.name}: ${money(o.monthly)}`)],
  ];
  const known = rows.filter(([, values]) => values.length);
  if (country && country !== 'UK') known.unshift(['Country', [COUNTRY[country]]]);
  if (!known.length) return null;
  return (
    <section aria-labelledby="glance" className={styles.glance}>
      <h2 id="glance">At a glance</h2>
      <dl>
        {known.map(([name, values]) => (
          <div key={name}>
            <dt>{name}</dt>
            {values.map((v, i) => <dd key={i}>{v}</dd>)}
          </div>
        ))}
      </dl>
    </section>
  );
}
