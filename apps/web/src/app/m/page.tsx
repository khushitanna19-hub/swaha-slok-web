'use client';

import { useI18n } from '../providers';
import { BirthForm } from '../../components/birth-form';
import '../page.css';
import styles from './mobile.module.css';

/**
 * Mobile entry point. Same form as the main site, but it lands on the condensed
 * result (`/m/kundli`) instead of the full chart page.
 */
export default function MobileHomePage() {
  const { t } = useI18n();

  return (
    <main id="main" className={`page page--form ${styles.page}`}>
      <section className="hero">
        <h1>{t.birthForm.title}</h1>
        <p className="hero-sub">{t.tagline}</p>
      </section>

      <section className="card" aria-label={t.birthForm.title}>
        <BirthForm resultPath="/m/kundli" />
      </section>
    </main>
  );
}
