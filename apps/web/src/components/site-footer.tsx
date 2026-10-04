'use client';

import Link from 'next/link';
import { useI18n } from '../app/providers';
import { CONTACT } from '../lib/site-config';
import styles from './site-footer.module.css';

export function SiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.col}>
          <span className={styles.brand}>{t.appName}</span>
          <p className={styles.tagline}>{t.footer.tagline}</p>
        </div>

        <div className={styles.col}>
          <h2 className={styles.heading}>{t.footer.quickLinks}</h2>
          <ul className={styles.list}>
            <li>
              <Link href="/">{t.nav.home}</Link>
            </li>
            <li>
              <Link href="/about">{t.nav.about}</Link>
            </li>
            <li>
              <Link href="/#reviews">{t.nav.reviews}</Link>
            </li>
            <li>
              <Link href="/generate">{t.nav.generate}</Link>
            </li>
          </ul>
        </div>

        <div className={styles.col}>
          <h2 className={styles.heading}>{t.footer.contactTitle}</h2>
          <ul className={styles.list}>
            <li>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>
                {CONTACT.phone}
              </a>
            </li>
            <li>{CONTACT.location}</li>
          </ul>
        </div>
      </div>

      <div className={styles.base}>
        <p className={styles.small}>
          &copy; {year} {t.footer.rights}
        </p>
        <p className={styles.small}>{t.footer.disclaimer}</p>
      </div>
    </footer>
  );
}
