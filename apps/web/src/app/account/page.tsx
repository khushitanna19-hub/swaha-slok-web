'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CustomerKundli } from '@swaha/contracts';
import { useI18n } from '../providers';
import { useCustomerAuth } from '../../lib/customer-auth';
import { getAccountKundlis } from '../../lib/api';
import styles from '../../components/auth.module.css';
import '../page.css';

export default function AccountPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { isAuthed, ready, customer, logout } = useCustomerAuth();

  const [kundlis, setKundlis] = useState<CustomerKundli[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthed) {
      router.replace('/login');
      return;
    }
    getAccountKundlis()
      .then(setKundlis)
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
          <h1>{t.auth.accountTitle}</h1>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              logout();
              router.push('/');
            }}
          >
            {t.auth.signOut}
          </button>
        </div>
        <p className="hero-sub">
          {t.auth.accountSignedInAs} {customer?.email}
        </p>
      </section>

      <section className="card">
        <h2>{t.auth.myKundlis}</h2>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {kundlis && kundlis.length === 0 && (
          <>
            <p className={styles.empty}>{t.auth.kundlisEmpty}</p>
            <p className={styles.empty}>{t.auth.kundlisHint}</p>
            <Link href="/generate" className="cta">
              {t.home.heroCta}
            </Link>
          </>
        )}

        {kundlis && kundlis.length > 0 && (
          <ul className={styles.list}>
            {kundlis.map((k) => (
              <li key={k.kundli_id} className={styles.item}>
                <span className={styles.itemBody}>
                  <span className={styles.itemTitle}>
                    {k.name || k.lagna || t.kundli.title}
                  </span>
                  <span className={styles.itemMeta}>
                    {[k.dob, k.tob, k.place].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <Link
                  href={`/kundli?kundli=${k.kundli_id}`}
                  className="btn btn--secondary btn--sm"
                >
                  {t.auth.viewKundli}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
