import Link from 'next/link';
import styles from './Button.module.css';

type Variant = 'primary' | 'ghost' | 'text' | 'ink';
type ButtonProps = React.ComponentPropsWithoutRef<'button'> & { variant?: Variant; wide?: boolean };
type LinkProps = { href: string; variant?: Variant; wide?: boolean; children: React.ReactNode };

const cls = (variant: Variant, wide?: boolean) => `${styles.button} ${styles[variant]} ${wide ? styles.wide : ''}`;

export function Button({ variant = 'primary', wide, type = 'button', ...rest }: ButtonProps) {
  return <button {...rest} type={type} className={cls(variant, wide)} />;
}

export function ButtonLink({ href, variant = 'primary', wide, children }: LinkProps) {
  return <Link href={href} className={cls(variant, wide)}>{children}</Link>;
}
