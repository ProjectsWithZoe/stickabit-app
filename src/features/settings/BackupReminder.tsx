'use client';

import Link from 'next/link';
import { useState } from 'react';
import { backupDue } from '@/data/backup';
import { useAppData } from '@/data/useAppData';
import { Button } from '@/ui/Button';
import styles from './settings.module.css';

const KEY = 'backup-not-today';
const dismissedOn = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export function BackupReminder() {
  const { data, space, today } = useAppData();
  const [dismissed, setDismissed] = useState(dismissedOn);
  if (space !== 'real' || dismissed === today || !backupDue(data, today)) return null;
  const notToday = () => {
    try { localStorage.setItem(KEY, today); } catch { /* it will ask again next time */ }
    setDismissed(today);
  };
  return (
    <aside aria-label="Backup" className={styles.reminder}>
      <p>Your stickers only live on this device. A backup keeps them safe.</p>
      <Link href="/settings">Save a backup</Link>
      <Button variant="text" onClick={notToday}>Not today</Button>
    </aside>
  );
}
