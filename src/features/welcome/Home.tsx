'use client';

import { useAppData } from '@/data/useAppData';
import { Today } from '@/features/today/Today';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { Welcome } from './Welcome';

export function Home() {
  const { status, data } = useAppData();
  if (status === 'loading') return <ScreenHeader title="Today" />;
  if (status === 'unavailable') {
    return (
      <ScreenHeader title="Today">
        <p>This browser is blocking storage, so nothing can be saved here. Try a normal window instead of a private one. Stories and Help still work.</p>
      </ScreenHeader>
    );
  }
  const isNew = !data.debts.length && !data.goals.length && !data.logs.length;
  return isNew ? <Welcome /> : <Today />;
}
