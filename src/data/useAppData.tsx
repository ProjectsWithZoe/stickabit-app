'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dayKey } from '@/domain/days';
import { emptyData, type AppData, type DayKey } from '@/domain/types';
import { sampleData } from './sample';
import { changeData, clearData, loadData, replaceData, SampleGoneError, SaveError, type Space } from './store';

export type Now = { today: DayKey; at: number };
export type Change = (fn: (data: AppData, now: Now) => AppData) => Promise<boolean>;
export type AppDataValue = {
  status: 'loading' | 'ready' | 'unavailable';
  data: AppData;
  space: Space;
  today: DayKey;
  /** Saves a change. False means nothing was saved. */
  change: Change;
  /** Swaps everything for restored data. */
  replace: (data: AppData) => Promise<boolean>;
  enterSample: () => Promise<boolean>;
  leaveSample: () => Promise<void>;
};

const Context = createContext<AppDataValue | null>(null);
const SPACE_KEY = 'space';

function rememberSpace(space: Space) {
  try { sessionStorage.setItem(SPACE_KEY, space); } catch { /* storage blocked: sample mode ends with the page */ }
}
function savedSpace(): Space {
  try { return sessionStorage.getItem(SPACE_KEY) === 'sample' ? 'sample' : 'real'; } catch { return 'real'; }
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ status: AppDataValue['status']; data: AppData; space: Space }>({ status: 'loading', data: emptyData(), space: 'real' });
  const [today, setToday] = useState<DayKey>('');
  const space = useRef<Space>('real');
  const channel = useRef<BroadcastChannel | null>(null);

  const load = useCallback(async (wanted: Space) => {
    let from = wanted;
    space.current = from;
    try {
      const data = await loadData(from).catch((error: unknown) => {
        if (!(error instanceof SampleGoneError)) throw error;
        from = 'real';
        space.current = from;
        rememberSpace(from);
        return loadData(from);
      });
      if (space.current === from) setState({ status: 'ready', data, space: from });
    } catch {
      setState({ status: 'unavailable', data: emptyData(), space: from });
    }
  }, []);

  useEffect(() => {
    const tick = () => setToday(dayKey(new Date()));
    const other = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('sticker-sheet');
    if (other) other.onmessage = () => { void load(space.current); };
    channel.current = other;
    tick();
    void load(savedSpace());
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
      const at = space.current;
      try {
        const data = await work();
        if (space.current === at) setState({ status: 'ready', data, space: at });
        channel.current?.postMessage('changed');
        return true;
      } catch (error) {
        if (error instanceof SaveError && error.cause instanceof SampleGoneError) await load('real');
        return false;
      }
    };
    return {
      ...state,
      status: today ? state.status : 'loading',
      today,
      change: (fn) => attempt(() => {
        const now = new Date();
        return changeData(space.current, (d) => fn(d, { today: dayKey(now), at: now.getTime() }));
      }),
      replace: (data) => attempt(async () => { await replaceData(space.current, data); return data; }),
      enterSample: async () => {
        try {
          await replaceData('sample', sampleData(dayKey(new Date())));
        } catch {
          return false;
        }
        rememberSpace('sample');
        await load('sample');
        channel.current?.postMessage('changed');
        return true;
      },
      leaveSample: async () => {
        rememberSpace('real');
        await load('real');
        await clearData('sample').catch(() => undefined);
        channel.current?.postMessage('changed');
      },
    };
  }, [state, today, load]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAppData(): AppDataValue {
  const value = useContext(Context);
  if (!value) throw new Error('useAppData needs AppDataProvider above it');
  return value;
}
