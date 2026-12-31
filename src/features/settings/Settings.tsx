'use client';

import Link from 'next/link';
import { useState } from 'react';
import { makeBackup, readBackup } from '@/data/backup';
import { forgetStories } from '@/data/savedStories';
import { useAppData } from '@/data/useAppData';
import { activeDebts, activeGoals } from '@/domain/totals';
import { emptyData, type AppData, type DayKey } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SaveProblem } from '@/ui/Field';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { StorageBlocked } from '@/ui/StorageBlocked';
import styles from './settings.module.css';

function download(data: AppData, today: DayKey) {
  const url = URL.createObjectURL(makeBackup(data));
  const link = document.createElement('a');
  link.href = url;
  link.download = `sticker-sheet-backup-${today}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

type Open = { what: 'backup' } | { what: 'restore'; data: AppData } | { what: 'delete' };

export function Settings() {
  const { status, space, data, today, change, replace } = useAppData();
  const [open, setOpen] = useState<Open | null>(null);
  const [failed, setFailed] = useState(false);
  const [badFile, setBadFile] = useState(false);
  const [done, setDone] = useState('');

  if (status === 'loading') return <ScreenHeader title="Settings" />;
  if (status === 'unavailable') return <StorageBlocked title="Settings" />;
  if (space === 'sample') {
    return <ScreenHeader title="Settings"><p>You are looking at sample data. Leave it to back up or delete your own.</p></ScreenHeader>;
  }

  const show = (next: Open) => { setOpen(next); setFailed(false); setBadFile(false); setDone(''); };
  const finish = (ok: boolean, words: string) => {
    setFailed(!ok);
    if (!ok) return;
    setOpen(null);
    setDone(words);
  };
  const save = async () => {
    const next = { ...data, lastBackupOn: today };
    download(next, today);
    finish(await change((d, now) => ({ ...d, lastBackupOn: now.today })), 'Your backup is in your downloads.');
  };
  const remove = async () => {
    const ok = await replace(emptyData()) && await forgetStories();
    finish(ok, 'Everything is deleted from this device.');
  };
  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    const read = readBackup(await file.text().catch(() => ''));
    input.value = '';
    setDone('');
    setBadFile(!read.ok);
    if (read.ok) show({ what: 'restore', data: read.data });
  };

  return (
    <>
      <ScreenHeader title="Settings"><p>Everything you type lives in this browser, on this device.</p></ScreenHeader>
      {done && <p role="status" className={styles.status}>{done}</p>}

      <section aria-labelledby="backup" className={styles.part}>
        <h2 id="backup">Backups</h2>
        <p>Browsers sometimes clear saved data. A backup is a file you keep, so you can put it all back.</p>
        <Button wide onClick={() => show({ what: 'backup' })}>Save a backup</Button>
        <label className={styles.file}>
          Choose a backup file
          <input type="file" accept="application/json,.json" onChange={(e) => void choose(e.currentTarget)} />
        </label>
        {badFile && <p role="alert"><strong>That file could not be read, so nothing has changed.</strong></p>}
      </section>

      <section aria-labelledby="delete" className={styles.part}>
        <h2 id="delete">Start fresh</h2>
        <p>This removes your debts, savings, plan and stickers from this device.</p>
        <Button variant="ghost" wide onClick={() => show({ what: 'delete' })}>Delete everything</Button>
      </section>

      <div className={styles.links}><Link href="/privacy">Privacy, in plain English</Link></div>

      {open?.what === 'backup' && (
        <Dialog open title="Save a backup" onClose={() => setOpen(null)}>
          <div className="stack">
            <p>Anyone who opens this file can read it. Keep it somewhere only you can get to.</p>
            {failed && <SaveProblem />}
            <Button wide onClick={() => void save()}>Save the file</Button>
          </div>
        </Dialog>
      )}
      {open?.what === 'restore' && (
        <Dialog open title="Replace what is here?" onClose={() => setOpen(null)}>
          <div className="stack">
            <p>This backup has {count(activeDebts(open.data).length, 'debt')}, {count(activeGoals(open.data).length, 'savings goal')} and {count(open.data.logs.length, 'log')}. It will replace everything on this device now.</p>
            {failed && <SaveProblem />}
            <Button variant="ink" wide onClick={async () => finish(await replace(open.data), 'Your backup is restored.')}>Yes, replace it</Button>
            <Button variant="ghost" wide onClick={() => setOpen(null)}>Keep what I have</Button>
          </div>
        </Dialog>
      )}
      {open?.what === 'delete' && (
        <Dialog open title="Delete everything?" onClose={() => setOpen(null)}>
          <div className="stack">
            <p>This cannot be undone. Save a backup first if you might want it later.</p>
            {failed && <SaveProblem />}
            <Button variant="ink" wide onClick={remove}>Yes, delete everything</Button>
            <Button variant="ghost" wide onClick={() => setOpen(null)}>Keep it</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
