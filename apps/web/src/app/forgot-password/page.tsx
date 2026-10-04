'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useI18n } from '../providers';
import { customerForgotPassword } from '../../lib/api';
import styles from '../../components/auth.module.css';
import '../page.css';

export default function ForgotPasswordPage() {
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await customerForgotPassword(email.trim());
      setDevLink(res.reset_url ?? null);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="page page--form">
      <section className="hero">
        <h1>{t.auth.forgotTitle}</h1>
        {!sent && <p className="hero-sub">{t.auth.forgotSub}</p>}
      </section>

      {sent ? (
        <section className={styles.notice} role="status">
          <h2>{t.auth.sendResetLink}</h2>
          <p>{t.auth.resetSent}</p>
          {devLink && (
            <p>
              <strong>{t.auth.resetDevLink}</strong>
              <br />
              <Link href={devLink} className={styles.devLink}>
                {devLink}
              </Link>
            </p>
          )}
          <Link href="/login">{t.auth.login}</Link>
        </section>
      ) : (
        <section className="card">
          <form className="form" onSubmit={onSubmit}>
            <label htmlFor="forgot-email">{t.auth.email}</label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="cta" disabled={busy}>
              {busy ? t.auth.sending : t.auth.sendResetLink}
            </button>
          </form>

          <p className={styles.foot}>
            <Link href="/login">{t.auth.login}</Link>
          </p>
        </section>
      )}
    </main>
  );
}
