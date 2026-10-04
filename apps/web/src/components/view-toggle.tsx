'use client';

import { usePathname } from 'next/navigation';
import { useI18n } from '../app/providers';
import styles from './view-toggle.module.css';

export type ViewMode = 'mobile' | 'desktop';

/**
 * The same screen in the other view. The query string is carried over by the
 * caller, so switching on a generated chart keeps the chart.
 */
export function counterpart(pathname: string, to: ViewMode): string {
  if (to === 'mobile') {
    if (pathname === '/kundli') return '/m/kundli';
    if (pathname === '/generate') return '/m';
    return '/m';
  }

  if (pathname === '/m/kundli') return '/kundli';
  if (pathname === '/m') return '/generate';
  if (pathname.startsWith('/m/')) return pathname.slice('/m'.length);
  return '/generate';
}

export function isMobileView(pathname: string): boolean {
  return pathname === '/m' || pathname.startsWith('/m/');
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <line x1="10.5" y1="18.5" x2="13.5" y2="18.5" />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="4" width="19" height="12.5" rx="2" />
      <line x1="12" y1="16.5" x2="12" y2="20.5" />
      <line x1="9" y1="20.5" x2="15" y2="20.5" />
    </svg>
  );
}

/** Icon switch between the phone-first view and the full-width view. */
export function ViewToggle() {
  const { t } = useI18n();
  const pathname = usePathname();
  const mobile = isMobileView(pathname);

  // Read the query string at click time rather than with useSearchParams: the
  // nav renders on every page, and useSearchParams would force those pages to
  // opt out of static rendering.
  const go = (to: ViewMode) => {
    const { search, hash } = window.location;
    window.location.href = `${counterpart(pathname, to)}${search}${hash}`;
  };

  return (
    <span className={styles.group} role="group" aria-label={t.view.label}>
      <button
        type="button"
        className={`${styles.btn} ${mobile ? styles.active : ''}`}
        aria-pressed={mobile}
        aria-label={t.view.mobile}
        title={t.view.mobile}
        onClick={() => go('mobile')}
      >
        <PhoneIcon />
      </button>
      <button
        type="button"
        className={`${styles.btn} ${!mobile ? styles.active : ''}`}
        aria-pressed={!mobile}
        aria-label={t.view.desktop}
        title={t.view.desktop}
        onClick={() => go('desktop')}
      >
        <MonitorIcon />
      </button>
    </span>
  );
}
