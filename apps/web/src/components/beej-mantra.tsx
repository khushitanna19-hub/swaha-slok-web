'use client';

import { useI18n } from '../app/providers';
import { beejMantraForNakshatra } from '../lib/beej-mantras';
import styles from './beej-mantra.module.css';

/**
 * The user's personal beej mantra, from the Moon nakshatra of their kundli —
 * shown here as text.
 *
 * The 108-jaap recording is a paid asset and is deliberately NOT served on this
 * card: the free card carries the mantra, and the full recording is what the
 * unlock on the suggested shloks below releases. Keeping the track off this
 * card is what makes that unlock mean anything.
 */
export default function BeejMantra({
  nakshatra,
}: {
  nakshatra?: string | null;
}) {
  const { t, locale } = useI18n();
  const isHi = locale === 'hi';
  const beej = beejMantraForNakshatra(nakshatra);

  if (!beej) return null;

  return (
    <section className="card" aria-label={t.beej.title}>
      <h2>{t.beej.title}</h2>

      <p className={styles.nakshatra}>
        <span className="kundli-label">{t.beej.nakshatraLabel}:</span>{' '}
        <strong>{isHi ? beej.nakshatra_hi : beej.nakshatra_en}</strong>
      </p>

      <p className={styles.mantra} lang="sa">
        {beej.beej_mantra}
      </p>
    </section>
  );
}
