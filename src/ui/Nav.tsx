'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Nav.module.css';

const tabs = [
  { href: '/', name: 'Today' },
  { href: '/plan', name: 'Plan' },
  { href: '/stories', name: 'Stories' },
];

export function Nav() {
  const path = usePathname();
  const isOn = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label="Main" className={styles.nav}>
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className={styles.tab} aria-current={isOn(t.href) ? 'page' : undefined}>{t.name}</Link>
      ))}
    </nav>
  );
}
