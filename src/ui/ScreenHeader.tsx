import Link from 'next/link';
import { Icon } from './icons';
import styles from './ScreenHeader.module.css';

type Props = { title: string; back?: { href: string; label: string }; children?: React.ReactNode };

export function HelpLink() {
  return <Link href="/help" className={styles.help}>Help</Link>;
}

export function ScreenHeader({ title, back, children }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        {back ? <Link href={back.href} className={styles.back}><Icon name="back" />{back.label}</Link> : <h1 className={styles.title}>{title}</h1>}
        <HelpLink />
      </div>
      {back && <h1 className={styles.big}>{title}</h1>}
      {children}
    </header>
  );
}
