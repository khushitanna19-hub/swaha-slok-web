'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '../providers';
import { generateKundli, getKundli } from '../../lib/api';
import NorthIndianChart from '../../components/north-indian-chart';
import type { NorthIndianHouse } from '../../components/north-indian-chart';
import SuggestedShloks from '../../components/suggested-shloks';
import BeejMantra from '../../components/beej-mantra';
import { NakshatraWallpaper } from '../../components/nakshatra-wallpaper';
import { JaapStatus } from '../../components/jaap-status';
import styles from '../../components/suggested-shloks.module.css';
import positionStyles from '../../components/kundli-positions.module.css';
import '../page.css';
import type { GenerateKundliResponse } from '@swaha/contracts';

// The WhatsApp number that receives a shared kundli (E.164, digits only, no
// "+"). Set NEXT_PUBLIC_WHATSAPP_NUMBER in the environment (see .env.example).
// When it is unset the link still works — WhatsApp opens its contact picker so
// the user can send the chart to anyone.
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '';

// Builds a wa.me deep link pre-filled with this kundli's code. Sending it is
// what triggers the automated reply: the bot matches the code to exactly one
// kundli, checks its payment, and sends the chart and audio back.
function whatsappLink(code: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(code)}`;
}

/** Degrees within the rashi as d°m', minutes truncated (matches the chart). */
function dms(deg?: number): string {
  if (deg === undefined) return '';
  const d = Math.floor(deg);
  return `${d}°${String(Math.floor((deg - d) * 60)).padStart(2, '0')}'`;
}

function KundliInner() {
  const { t } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const name = params.get('name') ?? '';
  const phone = params.get('phone') ?? '';
  const dob = params.get('dob') ?? '';
  const tob = params.get('tob') ?? '';
  const place = params.get('place') ?? '';
  // A stored kundli to reopen — the link WhatsApp sends carries only this id.
  const kundliId = params.get('kundli') ?? '';

  const [result, setResult] = useState<GenerateKundliResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // Birth details of the chart on screen. A `?kundli=` link carries none, so
  // they come from the stored row instead of the query string.
  const [details, setDetails] = useState({ name, dob, tob, place });
  // Editing the birth details re-writes the query string, which the effect
  // above already watches — so the chart regenerates in place.
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: '', dob: '', tob: '', place: '' });

  useEffect(() => {
    let cancelled = false;
    if (!kundliId && (!dob || !tob || !place)) {
      setError('Missing birth details.');
      setLoading(false);
      return;
    }
    // Re-runs whenever the details change (e.g. from the in-page editor), so
    // surface the loading state and clear any previous error.
    setLoading(true);
    setError(null);
    const request = kundliId
      ? getKundli(kundliId).then((r) => ({
          kundli: r,
          birth: { name: r.name ?? '', dob: r.dob ?? '', tob: r.tob ?? '', place: r.place ?? '' },
        }))
      : generateKundli({
          name: name || undefined,
          phone: phone || undefined,
          dob,
          tob,
          place,
        }).then((r) => ({ kundli: r, birth: { name, dob, tob, place } }));

    request
      .then(({ kundli, birth }) => {
        if (cancelled) return;
        setResult(kundli);
        setDetails(birth);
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

  function openEditor() {
    setDraft(details);
    setEditing(true);
  }

  function applyDetails(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (draft.name) next.set('name', draft.name);
    if (phone) next.set('phone', phone);
    next.set('dob', draft.dob);
    next.set('tob', draft.tob);
    next.set('place', draft.place);
    setEditing(false);
    router.replace(`/kundli?${next.toString()}`);
  }

  const chart = result?.chart;
  const houses: NorthIndianHouse[] = chart?.houses ?? [];
  const navamsa = chart?.navamsa;
  const chandra = chart?.chandra;

  // Graha name → degrees within its rashi, printed beside each abbreviation.
  const degrees: Record<string, number> = {};
  for (const g of [...(chart?.grahas ?? []), ...(chart?.outer_planets ?? [])]) {
    if (g.degree !== undefined) degrees[g.graha] = g.degree;
  }

  const nowYear = new Date().getFullYear();

  return (
    <main id="main" className="page">
      {loading && (
        <section className="card" aria-live="polite">
          <h2>{t.common.loading}</h2>
          {dob && tob && place && (
            <p className="hero-sub">
              {dob} · {tob} · {place} — {t.kundli.title}
            </p>
          )}
        </section>
      )}

      {error && (
        <section className="card">
          <p className="error" role="alert">
            {error}
          </p>
          <a href="/generate" className="cta" style={{ textDecoration: 'none' }}>
            ← {t.common.back}
          </a>
        </section>
      )}

      {result && !loading && !error && (
        <>
          <section className="card">
            <div className="card-head">
              <h2>{t.kundli.title}</h2>
              <button
                type="button"
                className="link-btn"
                onClick={editing ? () => setEditing(false) : openEditor}
              >
                {editing ? t.kundli.cancel : t.kundli.editDetails}
              </button>
            </div>
            {details.name && <p className="hero-sub">{details.name}</p>}

            {editing && (
              <form className="form" onSubmit={applyDetails}>
                <label htmlFor="edit-name">{t.birthForm.name}</label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />

                <label htmlFor="edit-dob">{t.birthForm.dob}</label>
                <input
                  id="edit-dob"
                  type="date"
                  required
                  value={draft.dob}
                  onChange={(e) => setDraft({ ...draft, dob: e.target.value })}
                />

                <label htmlFor="edit-tob">{t.birthForm.tob}</label>
                <input
                  id="edit-tob"
                  type="time"
                  required
                  value={draft.tob}
                  onChange={(e) => setDraft({ ...draft, tob: e.target.value })}
                />

                <label htmlFor="edit-place">{t.birthForm.place}</label>
                <input
                  id="edit-place"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={draft.place}
                  onChange={(e) => setDraft({ ...draft, place: e.target.value })}
                />

                <button type="submit" className="cta">
                  {t.kundli.applyDetails}
                </button>
              </form>
            )}

            <div className="kundli-grid">
              <div className="kundli-item">
                <span className="kundli-label">{t.kundli.lagna}</span>
                <span className="kundli-value">{result.chart.lagna}</span>
              </div>
              <div className="kundli-item">
                <span className="kundli-label">{t.kundli.moon}</span>
                <span className="kundli-value">
                  {result.chart.moon_nakshatra} ({result.chart.moon_rashi})
                </span>
              </div>
              <div className="kundli-item">
                <span className="kundli-label">Sun Rashi</span>
                <span className="kundli-value">{result.chart.sun_rashi}</span>
              </div>
              <div className="kundli-item">
                <span className="kundli-label">{t.kundli.code}</span>
                <span className="kundli-value">{result.code ?? '—'}</span>
              </div>
            </div>

            {result.code && <p className="field-hint">{t.kundli.codeHint}</p>}
          </section>

          <section className="card">
            <h2>{t.recommendation.chartTitle}</h2>
            <NorthIndianChart
              houses={houses}
              lagna={result.chart.lagna}
              caption={t.recommendation.lagnaCaption}
              degrees={degrees}
            />
          </section>

          {chandra && (
            <section className="card">
              <h2>{t.recommendation.chandraTitle}</h2>
              <NorthIndianChart
                houses={chandra.houses}
                lagna={chandra.lagna}
                caption={t.recommendation.lagnaCaption}
              />
            </section>
          )}

          {navamsa && (
            <section className="card">
              <h2>{t.recommendation.navamsaTitle}</h2>
              <NorthIndianChart
                houses={navamsa.houses}
                lagna={navamsa.lagna}
                caption={t.recommendation.lagnaCaption}
              />
            </section>
          )}

          <section className="card">
            <h2>{t.recommendation.positionsTitle}</h2>
            <div className={positionStyles.wrap}>
              <table className={positionStyles.table}>
                <thead>
                  <tr>
                    <th>{t.recommendation.colPlanet}</th>
                    <th>{t.recommendation.colRashi}</th>
                    <th>{t.recommendation.colDegree}</th>
                    <th>{t.recommendation.colNakshatra}</th>
                    <th>{t.recommendation.colPada}</th>
                    <th>{t.recommendation.colHouse}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...(chart?.grahas ?? []), ...(chart?.outer_planets ?? [])].map(
                    (g) => (
                      <tr key={g.graha}>
                        <td>
                          {g.graha}
                          {g.retrograde ? ' (R)' : ''}
                        </td>
                        <td>{g.rashi}</td>
                        <td>{dms(g.degree)}</td>
                        <td>{g.nakshatra ?? ''}</td>
                        <td>{g.pada ?? ''}</td>
                        <td>{g.house ?? ''}</td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {chart?.dashas && chart.dashas.length > 0 && (
            <section className="card">
              <h2>{t.recommendation.dashaTitle}</h2>
              <div className={positionStyles.wrap}>
                <table className={positionStyles.table}>
                  <thead>
                    <tr>
                      <th>{t.recommendation.colGraha}</th>
                      <th>{t.recommendation.colStart}</th>
                      <th>{t.recommendation.colEnd}</th>
                      <th>{t.recommendation.colYears}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.dashas.map((d, i) => {
                      const active = nowYear >= d.start && nowYear < d.end;
                      return (
                        <tr
                          key={`${d.graha}-${d.start}-${i}`}
                          className={active ? positionStyles.active : undefined}
                        >
                          <td>
                            {d.graha}
                            {active && (
                              <span className={positionStyles.badge}>
                                {t.recommendation.activeToday}
                              </span>
                            )}
                          </td>
                          <td>{d.start}</td>
                          <td>{d.end}</td>
                          <td>{d.years}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* The user's own beej mantra, from their Moon nakshatra. */}
          <BeejMantra nakshatra={result.chart.moon_nakshatra} />

          <section className="card">
            <SuggestedShloks
              kundliId={result.kundli_id}
              userId={result.user_id}
              moonNakshatra={result.chart.moon_nakshatra}
            />

            <div className={styles.wallpaper}>
              <h3>{t.wallpaper.title}</h3>
              <NakshatraWallpaper nakshatra={result.chart.moon_nakshatra} />
            </div>
          </section>

          {/* Background jaap: the server keeps counting after the page closes. */}
          <section className="card">
            <h2>{t.jaap.title}</h2>
            <p className="field-hint">{t.jaap.note}</p>
            <JaapStatus kundliId={result.kundli_id} />
          </section>

          {/* Sending the kundli code is what triggers the automated reply. */}
          <section className="card" aria-label={t.whatsapp.title}>
            <h2>{t.whatsapp.title}</h2>

            <div className="whatsapp-card">
              <p className="whatsapp-teaser">{t.whatsapp.note}</p>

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
                <p className="whatsapp-note">{t.whatsapp.codeUnavailable}</p>
              )}
              <p className="whatsapp-note">{t.whatsapp.success}</p>
            </div>
          </section>

          <a href="/generate" className="cta" style={{ textDecoration: 'none' }}>
            ← {t.common.back}
          </a>
        </>
      )}
    </main>
  );
}

export default function KundliPage() {
  return (
    <Suspense fallback={<p>{'Loading…'}</p>}>
      <KundliInner />
    </Suspense>
  );
}
