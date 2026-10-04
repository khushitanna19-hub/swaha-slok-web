'use client';

import Link from 'next/link';
import { useI18n } from '../providers';
import styles from './about.module.css';

export default function AboutPage() {
  const { t } = useI18n();

  const values = [
    { title: t.about.value1Title, text: t.about.value1Text },
    { title: t.about.value2Title, text: t.about.value2Text },
    { title: t.about.value3Title, text: t.about.value3Text },
  ];

  return (
    <main id="main" className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1>{t.about.title}</h1>
          <p className={styles.intro}>{t.about.intro}</p>
        </header>

        <section className={styles.block}>
          <h2>{t.about.missionTitle}</h2>
          <p>{t.about.missionText}</p>
        </section>

        <section className={styles.block}>
          <h2>{t.about.accuracyTitle}</h2>
          <p>{t.about.accuracyText}</p>
        </section>

        <section className={styles.block}>
          <h2>{t.about.valuesTitle}</h2>
          <ul className={styles.values}>
            {values.map((value) => (
              <li key={value.title}>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.ctaRow}>
          <Link href="/generate" className="btn btn--primary">
            {t.about.cta}
          </Link>
        </div>
      </div>
    </main>
  );
}
