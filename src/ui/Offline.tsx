'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { keepStory } from '@/data/savedStories';

const on = () => process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator;

/** Keeps the main screens and each opened story on the device, so they open with no signal. */
export function Offline() {
  const path = usePathname();
  useEffect(() => {
    if (on()) void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);
  useEffect(() => {
    if (on() && path.startsWith('/stories/')) void keepStory(path).catch(() => undefined);
  }, [path]);
  return null;
}
