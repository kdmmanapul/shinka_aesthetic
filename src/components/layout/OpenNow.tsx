'use client';

import { useSyncExternalStore } from 'react';
import { clinicStatus } from '@/lib/hours';

const subscribe = (notify: () => void) => {
  const id = window.setInterval(notify, 30_000);
  return () => window.clearInterval(id);
};

/** Reads the clock in Manila, wherever the visitor is. */
export function OpenNow() {
  const status = useSyncExternalStore(
    subscribe,
    () => clinicStatus(new Date()),
    () => '',
  );
  return status ? <span>{status}</span> : null;
}
