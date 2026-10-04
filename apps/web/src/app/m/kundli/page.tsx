'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '../../providers';
import { generateKundli, getKundli } from '../../../lib/api';
import NorthIndianChart from '../../../components/north-indian-chart';
import type { NorthIndianHouse } from '../../../components/north-indian-chart';
import SuggestedShloks from '../../../components/suggested-shloks';
import { NakshatraWallpaper } from '../../../components/nakshatra-wallpaper';
import '../../page.css';
import styles from '../mobile.module.css';
import type { GenerateKundliResponse } from '@swaha/contracts';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '';

function whatsappLink(code: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(code)}`;
}

/**
 * The condensed, phone-first result: only what the WhatsApp reply carries —
 * the chart, the mantra (locked until the unlock is paid) and the wallpaper
 * placeholder. The detailed tables and extra charts stay on `/kundli`.
 */
function MobileKundliInner() {
  const { t } = useI18n();
  const params = useSearchParams();
  const name = params.get('name') ?? '';
  const phone = params.get('phone') ?? '';
  const dob = params.get('dob') ?? '';
  const tob = params.get('tob') ?? '';
  const place = params.get('place') ?? '';
  const kundliId = params.get('kundli') ?? '';

  const [result, setResult] = useState<GenerateKundliResponse | null>(null);
  const [displayName, setDisplayName] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!kundliId && (!dob || !tob || !place)) {
      setError('Missing birth details.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const request = kundliId
      ? getKundli(kundliId).then((r) => ({ kundli: r, resolved: r.name ?? '' }))
      : generateKundli({
          name: name || undefined,
          phone: phone || undefined,
          dob,
          tob,
          place,
        }).then((r) => ({ kundli: r, resolved: name }));

    request
      .then(({ kundli, resolved }) => {
        if (cancelled) return;
        setResult(kundli);
        setDisplayName(resolved);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [kundliId, dob, tob, place, name, phone]);

  const chart = result?.chart;
  const houses: NorthIndianHouse[] = chart?.houses ?? [];

  return (
    <main id="main" className={`page page--form ${styles.page}`}>
      {loading && (
        <section className="card" aria-live="polite">
          <p className={styles.note}>{t.common.loading}</p>
        </section>
      )}

      {error && !loading && (
        <section className="card">
          <p className="error" role="alert">
            {error}
          </p>
          <Link href="/m" className="cta">
            {t.common.back}
          </Link>
        </section>
      )}

      {result && !loading && !error && (
        <>
          <section className="card">
            <h1 className={styles.title}>{t.kundli.title}</h1>
            {displayName && <p className={styles.subtle}>{displayName}</p>}

            <NorthIndianChart
              houses={houses}
              lagna={result.chart.lagna}
              caption={t.recommendation.lagnaCaption}
            />

            {result.code && (
              <p className={styles.codeRow}>
                <span className="kundli-label">{t.kundli.code}</span>
                <span className={styles.code}>{result.code}</span>
              </p>
            )}
          </section>

          {/* The mantra, locked until the ₹99 unlock is paid for. */}
          <section className="card">
            <SuggestedShloks
              kundliId={result.kundli_id}
              userId={result.user_id}
              moonNakshatra={result.chart.moon_nakshatra}
            />
          </section>

          {/* The nakshatra wallpaper (generated on first request). */}
          <section className="card">
            <h2>{t.wallpaper.title}</h2>
            <NakshatraWallpaper nakshatra={result.chart.moon_nakshatra} />
          </section>

          <section className="card">
            <h2>{t.whatsapp.title}</h2>
            <p className={styles.note}>{t.whatsapp.note}</p>
            {result.code ? (
              <a
                className="cta whatsapp-cta"
                href={whatsappLink(result.code)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.whatsapp.continue}
              </a>
            ) : (
              <p className={styles.note}>{t.whatsapp.codeUnavailable}</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default function MobileKundliPage() {
  return (
    <Suspense fallback={<p>{'Loading…'}</p>}>
      <MobileKundliInner />
    </Suspense>
  );
}
