'use client';

import { useAppData } from '@/data/useAppData';
import { monthName } from '@/domain/days';
import { ScreenHeader } from '@/ui/ScreenHeader';

export function Today() {
  const { data, today } = useAppData();
  return (
    <>
      <ScreenHeader title={monthName(today)} />
      {data.logs.length === 0 && (
        <p className="section small quiet">Saved on this device only. Add this app to your home screen to find it again.</p>
      )}
    </>
  );
}
