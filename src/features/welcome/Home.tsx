'use client';

import { useAppData } from '@/data/useAppData';
import { Today } from '@/features/today/Today';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { StorageBlocked } from '@/ui/StorageBlocked';
import { Welcome } from './Welcome';

export function Home() {
  const { status, data, today } = useAppData();
  if (status === 'loading') return <ScreenHeader title="Today" />;
  if (status === 'unavailable') return <StorageBlocked title="Today" />;
  const isNew = !data.debts.length && !data.goals.length && !data.logs.length && data.step?.on !== today;
  return isNew ? <Welcome /> : <Today />;
}
