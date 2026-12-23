'use client';

import { useEffect } from 'react';

/** Registers the service worker in production only (never in `next dev`). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is progressive enhancement — ignore failures.
    });
  }, []);
  return null;
}
