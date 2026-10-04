'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '../providers';
import { customerResetPassword } from '../../lib/api';
import styles from '../../components/auth.module.css';
import '../page.css';

function ResetInner() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError(t.auth.shortPassword);
      return;
    }
    if (password !== confirm) {
      setError(t.auth.mismatch);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await customerResetPassword({ token, password });
      setDone(true);
      setTimeout(() => router.push('/login'), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <main id="main" className="page page--form">
        <section className="card">
          <p className="error" role="alert">
            {t.auth.resetMissingToken}
          </p>
          <Link href="/forgot-password">{t.auth.forgotTitle}</Link>
        </section>
      </main>
    );
  }

  return (
    <main id="main" className="page page--form">
      <section className="hero">
        <h1>{t.auth.resetTitle}</h1>
        {!done && <p className="hero-sub">{t.auth.resetSub}</p>}
      </section>

      {done ? (
        <section className={styles.notice} role="status">
          <h2>{t.auth.resetTitle}</h2>
          <p>{t.auth.resetDone}</p>
          <Link href="/login">{t.auth.login}</Link>
        </section>
      ) : (
        <section className="card">
          <form className="form" onSubmit={onSubmit}>
            <label htmlFor="reset-password">{t.auth.newPassword}</label>
            <input
              id="reset-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <label htmlFor="reset-confirm">{t.auth.confirmPassword}</label>
            <input
              id="reset-confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="cta" disabled={busy}>
              {busy ? t.auth.resetting : t.auth.resetAction}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p>{'Loading…'}</p>}>
      <ResetInner />
    </Suspense>
  );
}
