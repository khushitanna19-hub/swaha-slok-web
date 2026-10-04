'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { track, trackPageHide } from '../lib/api';

/**
 * Fires a page_view on every route and flushes the time-on-page on unload.
 * Device + source are derived server-side from the User-Agent and query/referrer.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const startRef = useRef(Date.now());

  useEffect(() => {
    track('page_view');
    startRef.current = Date.now();
  }, [pathname]);

  useEffect(() => {
    const onHide = () => trackPageHide(Date.now() - startRef.current);
    window.addEventListener('pagehide', onHide);
    return () => window.removeEventListener('pagehide', onHide);
  }, []);

  return null;
}
