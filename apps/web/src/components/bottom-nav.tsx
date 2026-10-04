'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '../app/providers';
import styles from './bottom-nav.module.css';

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const HOME = 'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5';
const GENERATE = 'M12 3v12m0 0 4-4m-4 4-4-4M5 21h14';
const KUNDLIS = 'M4 6h16M4 12h16M4 18h10';
const PROFILE = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0';

/**
 * App-style bottom tab bar, shown only on phone-width screens. It is purely
 * viewport-driven (any phone model), independent of the /m route, and sits
 * above the "now chanting" bar when both are visible.
 */
export function BottomNav() {
  const { t } = useI18n();
  const pathname = usePathname();

  const tabs = [
    { href: '/', label: t.nav.home, d: HOME, active: pathname === '/' },
    { href: '/generate', label: t.nav.generateShort, d: GENERATE, active: pathname === '/generate' },
    { href: '/account', label: t.nav.myKundlis, d: KUNDLIS, active: pathname === '/account' },
    { href: '/profile', label: t.nav.profile, d: PROFILE, active: pathname === '/profile' },
  ];

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <nav className={styles.nav} aria-label={t.nav.menuLabel}>
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${styles.tab} ${tab.active ? styles.active : ''}`}
            aria-current={tab.active ? 'page' : undefined}
          >
            <Icon d={tab.d} />
            <span className={styles.label}>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
