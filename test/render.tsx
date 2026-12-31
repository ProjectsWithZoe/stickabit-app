import { render } from '@testing-library/react';
import { AppDataProvider } from '@/data/useAppData';
import { clearData, replaceData } from '@/data/store';
import type { AppData } from '@/domain/types';

/** Renders with saved data already in the browser. */
export async function renderWith(ui: React.ReactNode, data?: AppData) {
  sessionStorage.clear();
  await clearData('real');
  if (data) await replaceData('real', data);
  return render(<AppDataProvider>{ui}</AppDataProvider>);
}

export function setToday(y: number, month: number, d: number, h = 12) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(y, month - 1, d, h) });
}

export function blockSaving() {
  return vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
}
