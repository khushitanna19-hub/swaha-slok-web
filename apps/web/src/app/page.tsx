'use client';

import Link from 'next/link';
import { useI18n } from './providers';
import NorthIndianChart from '../components/north-indian-chart';
import type { NorthIndianHouse } from '../components/north-indian-chart';
import { ReviewsSection } from '../components/reviews-section';
import { ContactSection } from '../components/contact-section';
import styles from './home.module.css';

// A fixed, illustrative chart for the hero — the real proof object for the
// product. Not tied to any person's birth details.
const SAMPLE_HOUSES: NorthIndianHouse[] = [
  { house: 1, grahas: ['Mars'] },
  { house: 2, grahas: ['Venus'] },
  { house: 4, grahas: ['Moon', 'Ketu'] },
  { house: 5, grahas: ['Jupiter'] },
  { house: 7, grahas: ['Saturn'] },
  { house: 9, grahas: ['Sun', 'Mercury'] },
  { house: 10, grahas: ['Rahu'] },
];

export default function HomePage() {
  const { t } = useI18n();

  const steps = [
    { n: '1', title: t.home.step1Title, text: t.home.step1Text },
    { n: '2', title: t.home.step2Title, text: t.home.step2Text },
    { n: '3', title: t.home.step3Title, text: t.home.step3Text },
  ];

  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>कुंडली → श्लोक → जप</p>
              <h1>{t.home.heroTitle}</h1>
              <p className={styles.heroSub}>{t.home.heroSub}</p>

              <div className={styles.heroActions}>
                <Link href="/generate" className="btn btn--primary">
                  {t.home.heroCta}
                </Link>
                <a href="#how" className="btn btn--secondary">
                  {t.home.heroSecondary}
                </a>
              </div>

              <ul className={styles.trust}>
                <li>{t.home.trust1}</li>
                <li>{t.home.trust2}</li>
                <li>{t.home.trust3}</li>
              </ul>
            </div>

            <div className={styles.chartCard}>
              <NorthIndianChart
                houses={SAMPLE_HOUSES}
                lagna="Mesha (Aries)"
                caption={t.home.chartCaption}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="how" className={styles.how}>
        <div className="container">
          <h2>{t.home.howTitle}</h2>
          <p className={styles.lead}>{t.home.howSub}</p>

          <ol className={styles.steps}>
            {steps.map((step) => (
              <li key={step.n} className={styles.step}>
                <span className={styles.stepNo} aria-hidden="true">
                  {step.n}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.ctaBand}>
        <div className="container">
          <div className={styles.ctaInner}>
            <div>
              <h2>{t.home.ctaTitle}</h2>
              <p>{t.home.ctaSub}</p>
            </div>
            <Link href="/generate" className="btn btn--primary">
              {t.home.heroCta}
            </Link>
          </div>
        </div>
      </section>

      <div className="container">
        <ReviewsSection />
        <ContactSection />
      </div>
    </main>
  );
}
