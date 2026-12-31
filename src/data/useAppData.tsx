'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dayKey } from '@/domain/days';
import { emptyData, type AppData, type DayKey } from '@/domain/types';
import { changeData, loadData, replaceData } from './store';

export type Now = { today: DayKey; at: number };
export type Change = (fn: (data: AppData, now: Now) => AppData) => Promise<boolean>;
export type AppDataValue = {
  status: 'loading' | 'ready' | 'unavailable';
  data: AppData;
  today: DayKey;
  /** Saves a change. False means nothing was saved. */
  change: Change;
  /** Swaps everything for restored data. */
  replace: (data: AppData) => Promise<boolean>;
};

const Context = createContext<AppDataValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ status: AppDataValue['status']; data: AppData }>({ status: 'loading', data: emptyData() });
  const [today, setToday] = useState<DayKey>('');
  const channel = useRef<BroadcastChannel | null>(null);

  const load = useCallback(() => loadData().then(
    (data) => setState({ status: 'ready', data }),
    () => setState({ status: 'unavailable', data: emptyData() }),
  ), []);

  useEffect(() => {
    const tick = () => setToday(dayKey(new Date()));
    const other = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('sticker-sheet');
    if (other) other.onmessage = () => { void load(); };
    channel.current = other;
    tick();
    void load();
    const timer = setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      other?.close();
      // Work still finishing must not post to a closed channel.
      channel.current = null;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [load]);

  const value = useMemo<AppDataValue>(() => {
    const attempt = async (work: () => Promise<AppData>) => {
      try {
        const data = await work();
        setState({ status: 'ready', data });
        channel.current?.postMessage('changed');
        return true;
      } catch {
        return false;
      }
    };
    return {
      ...state,
      status: today ? state.status : 'loading',
      today,
      change: (fn) => attempt(() => {
        const now = new Date();
        return changeData((d) => fn(d, { today: dayKey(now), at: now.getTime() }));
      }),
      replace: (data) => attempt(async () => { await replaceData(data); return data; }),
    };
  }, [state, today]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAppData(): AppDataValue {
  const value = useContext(Context);
  if (!value) throw new Error('useAppData needs AppDataProvider above it');
  return value;
}
