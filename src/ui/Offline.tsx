'use client';

import { useEffect } from 'react';

/** Keeps a copy of the site on the device, so it opens with no signal. */
export function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);
  return null;
}
