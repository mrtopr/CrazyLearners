'use client';

import { useEffect, useState } from 'react';
import { WorkspacePageSkeleton } from './Loaders';

const LOADING_MESSAGES = [
  'Opening Study Desk…',
  'Preparing NCERT & PYQ index…',
  'Loading your saved progress…',
];

export function BeautifulLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return <WorkspacePageSkeleton statusText={LOADING_MESSAGES[messageIndex]} />;
}
