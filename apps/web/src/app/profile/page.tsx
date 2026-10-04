'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useI18n } from '../providers';
import { useCustomerAuth } from '../../lib/customer-auth';
import { getAccountStats, type AccountStats } from '../../lib/api';
import { beejMantraForSlug } from '../../lib/beej-mantras';
import styles from '../../components/auth.module.css';
import '../page.css';

export default function ProfilePage() {
  const { t } = useI18n();
  const router = useRouter();
  const { isAuthed, ready, customer } = useCustomerAuth();
  const [stats, setStats] = useState<AccountStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthed) {
      router.replace('/login');
      return;
    }
    getAccountStats()
      .then(setStats)
      .catch((e: Error) => setError(e.message));
  }, [ready, isAuthed, router]);

  if (!ready || !isAuthed) {
    return (
      <main id="main" className="page page--form">
        <p className="hero-sub">{t.common.loading}</p>
      </main>
    );
  }

  return (
    <main id="main" className="page">
      <section className="card">
        <div className="card-head">
          <h1>{t.profile.title}</h1>
        </div>
        <p className="hero-sub">
          {t.auth.accountSignedInAs} {customer?.email}
        </p>
        <p className="hero-sub">
          {t.profile.kundliCount}: <strong>{stats?.kundli_count ?? 0}</strong>
          {' · '}
          {t.profile.audioPlays}: <strong>{stats?.audio_plays_total ?? 0}</strong>
        </p>
      </section>

      <section className="card">
        <h2>{t.auth.myKundlis}</h2>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {stats && stats.kundlis.length === 0 && (
          <p className={styles.empty}>{t.auth.kundlisEmpty}</p>
        )}

        {stats && stats.kundlis.length > 0 && (
          <ul className={styles.list}>
            {stats.kundlis.map((k) => {
              const beej = beejMantraForSlug(k.moon_nakshatra);
              return (
                <li key={k.kundli_id} className={styles.item}>
                  <span className={styles.itemBody}>
                    <span className={styles.itemTitle}>
                      {k.name || k.lagna || t.kundli.title}
                    </span>
                    <span className={styles.itemMeta}>
                      {[k.dob, k.tob, k.place].filter(Boolean).join(' · ')}
                    </span>
                    <span className={styles.itemMeta}>
                      {t.profile.beejMantra}:{' '}
                      {beej ? beej.beej_mantra : (k.moon_nakshatra ?? '—')}
                    </span>
                  </span>
                  <Link
                    href={`/kundli?kundli=${k.kundli_id}`}
                    className="btn btn--secondary btn--sm"
                  >
                    {t.auth.viewKundli}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>{t.profile.playsByAudio}</h2>

        {stats && stats.plays_by_audio.length === 0 && (
          <p className={styles.empty}>{t.profile.noAudio}</p>
        )}

        {stats && stats.plays_by_audio.length > 0 && (
          <ul className={styles.list}>
            {stats.plays_by_audio.map((p) => (
              <li key={p.audio_url} className={styles.item}>
                <span className={styles.itemBody}>
                  <span className={styles.itemTitle}>
                    {p.audio_url.split('/').pop()}
                  </span>
                </span>
                <span className="hero-sub">
                  {p.plays} {t.profile.plays}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
