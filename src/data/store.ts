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

/** Another tab left sample data and cleared it. It must not be mistaken for a new visitor's empty data. */
export class SampleGoneError extends Error {}

// Keeps the app's first name. A new name here would hide everything people have already saved.
const open = () => openDB<Schema>('sticker-sheet', 1, { upgrade: (db) => { db.createObjectStore('records'); } });

function read(space: Space, stored: unknown): AppData {
  if (stored !== undefined) return appDataSchema.parse(stored);
  if (space === 'sample') throw new SampleGoneError('Sample data has been cleared.');
  return emptyData();
}

export async function loadData(space: Space): Promise<AppData> {
  const db = await open();
  try {
    return read(space, await db.get('records', space));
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
        const next = fn(read(space, await tx.store.get(space)));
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
