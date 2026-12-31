import { openDB, type DBSchema } from 'idb';
import { appDataSchema, emptyData, type AppData } from '@/domain/types';

// 'sample' held the made-up data of an earlier version. It is deleted whenever everything is replaced.
type Key = 'real' | 'sample';

interface Schema extends DBSchema {
  records: { key: Key; value: unknown };
}

/** The browser would not read or write. Nothing was changed. */
export class SaveError extends Error {
  constructor(cause: unknown) {
    super('The browser did not save this.', { cause });
    this.name = 'SaveError';
  }
}

// Keeps the app's first name, and the 'real' key. A new name here would hide everything people have already saved.
const open = () => openDB<Schema>('sticker-sheet', 1, { upgrade: (db) => { db.createObjectStore('records'); } });
const KEY = 'real';

function read(stored: unknown): AppData {
  return stored === undefined ? emptyData() : appDataSchema.parse(stored);
}

export async function loadData(): Promise<AppData> {
  const db = await open();
  try {
    return read(await db.get('records', KEY));
  } finally {
    db.close();
  }
}

/** Reads and writes in one transaction, so two tabs cannot overwrite each other. */
export async function changeData(fn: (data: AppData) => AppData): Promise<AppData> {
  try {
    const db = await open();
    try {
      const tx = db.transaction('records', 'readwrite');
      const settled = tx.done.catch(() => undefined);
      try {
        const next = fn(read(await tx.store.get(KEY)));
        await tx.store.put(next, KEY);
        await tx.done;
        return next;
      } catch (error) {
        try { tx.abort(); } catch { /* already finished */ }
        await settled;
        throw error;
      }
    } finally {
      db.close();
    }
  } catch (error) {
    throw new SaveError(error);
  }
}

export async function replaceData(data: AppData): Promise<void> {
  try {
    const db = await open();
    try {
      const tx = db.transaction('records', 'readwrite');
      await Promise.all([tx.store.put(data, KEY), tx.store.delete('sample'), tx.done]);
    } finally {
      db.close();
    }
  } catch (error) {
    throw new SaveError(error);
  }
}

export async function clearData(): Promise<void> {
  try {
    const db = await open();
    try {
      const tx = db.transaction('records', 'readwrite');
      await Promise.all([tx.store.delete(KEY), tx.store.delete('sample'), tx.done]);
    } finally {
      db.close();
    }
  } catch (error) {
    throw new SaveError(error);
  }
}
