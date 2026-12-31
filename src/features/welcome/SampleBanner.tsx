'use client';

import { useAppData } from '@/data/useAppData';
import { Button } from '@/ui/Button';
import styles from './welcome.module.css';

export function SampleBanner() {
  const { space, status, leaveSample } = useAppData();
  if (space !== 'sample' || status !== 'ready') return null;
  return (
    <aside aria-label="Sample data" className={styles.banner}>
      <p>This is made-up sample data.</p>
      <Button variant="text" onClick={() => void leaveSample()}>Leave sample data</Button>
    </aside>
  );
}
