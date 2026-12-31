import { openDB, type DBSchema } from 'idb';
import { appDataSchema, emptyData, type AppData } from '@/domain/types';

export type Space = 'real' | 'sample';

interface Schema extends DBSchema {
  records: { key: Space; value: unknown };
}

/** The browser would not read or write. Nothing was changed. */
export class SaveError extends Error {
  constructor(cause: unknown) {
    super('The browser did not save this.', { cause });
    this.name = 'SaveError';
  }
}

const open = () => openDB<Schema>('sticker-sheet', 1, { upgrade: (db) => { db.createObjectStore('records'); } });

const read = (stored: unknown): AppData => (stored === undefined ? emptyData() : appDataSchema.parse(stored));

export async function loadData(space: Space): Promise<AppData> {
  const db = await open();
  try {
    return read(await db.get('records', space));
  } finally {
    db.close();
  }
}

/** Reads and writes in one transaction, so two tabs cannot overwrite each other. */
export async function changeData(space: Space, fn: (data: AppData) => AppData): Promise<AppData> {
  try {
    const db = await open();
    try {
      const tx = db.transaction('records', 'readwrite');
      const settled = tx.done.catch(() => undefined);
      try {
        const next = fn(read(await tx.store.get(space)));
        await tx.store.put(next, space);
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

export async function replaceData(space: Space, data: AppData): Promise<void> {
  try {
    const db = await open();
    try {
      await db.put('records', data, space);
    } finally {
      db.close();
    }
  } catch (error) {
    throw new SaveError(error);
  }
}

export async function clearData(space: Space): Promise<void> {
  try {
    const db = await open();
    try {
      await db.delete('records', space);
    } finally {
      db.close();
    }
  } catch (error) {
    throw new SaveError(error);
  }
}
