'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useI18n } from '../app/providers';
import { useCustomerAuth } from '../lib/customer-auth';
import { LangToggle } from './lang-toggle';
import { ViewToggle } from './view-toggle';
import styles from './site-nav.module.css';

interface NavLink {
  href: string;
  label: string;
  /** True for real routes (Home, About); false for home-page anchors. */
  page?: boolean;
}

export function SiteNav() {
  const { t } = useI18n();
  const { isAuthed, customer, logout } = useCustomerAuth();
  const pathname = usePathname();
  const router = useRouter();

  const links: NavLink[] = [
    { href: '/', label: t.nav.home, page: true },
    { href: '/about', label: t.nav.about, page: true },
    { href: '/#reviews', label: t.nav.reviews },
    { href: '/#contact', label: t.nav.contact },
  ];

  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          {t.appName}
        </Link>

        <nav aria-label={t.nav.menuLabel} className={styles.links}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.link}
              aria-current={
                link.page && pathname === link.href ? 'page' : undefined
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <ViewToggle />
          <LangToggle />
          <Link
            href={isAuthed ? '/profile' : '/login'}
            className={styles.profileIcon}
            aria-label={isAuthed ? t.nav.profile : t.nav.login}
            title={isAuthed ? t.nav.profile : t.nav.login}
          >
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
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
          </Link>

          {isAuthed ? (
            <>
              <Link
                href="/account"
                className={`${styles.account} ${styles.accountTruncate}`}
              >
                {customer?.name || customer?.email || t.nav.account}
              </Link>
              <button
                type="button"
                className={styles.signOut}
                onClick={() => {
                  logout();
                  router.push('/');
                }}
              >
                {t.nav.logout}
              </button>
            </>
          ) : (
            <Link href="/login" className={styles.account}>
              {t.nav.login}
            </Link>
          )}

          <Link href="/generate" className="btn btn--primary btn--sm">
            {t.nav.generate}
          </Link>
        </div>
      </div>
    </header>
  );
}
