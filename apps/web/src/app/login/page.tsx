'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useI18n } from '../providers';
import { useCustomerAuth } from '../../lib/customer-auth';
import { adminLogin } from '../../lib/api';
import styles from '../../components/auth.module.css';
import '../page.css';

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3002';

type Mode = 'customer' | 'admin';

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { login } = useCustomerAuth();

  const [mode, setMode] = useState<Mode>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'customer') {
        await login(email.trim(), password);
        router.push('/account');
        return;
      }

      // Admin: authenticate, then hand the session to the CMS in the URL
      // fragment (never sent to a server, cleared by the CMS on load).
      const res = await adminLogin(email.trim(), password);
      const fragment = new URLSearchParams({
        access_token: res.access_token,
        email: res.admin.email,
        role: res.admin.role,
      });
      window.location.href = `${CMS_URL}/#${fragment.toString()}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
      setBusy(false);
    }
  };

  return (
    <main id="main" className="page page--form">
      <section className="hero">
        <h1>{t.auth.loginTitle}</h1>
        <p className="hero-sub">{t.auth.loginSub}</p>
      </section>

      <div className={styles.roles} role="group" aria-label={t.auth.loginTitle}>
        <button
          type="button"
          className={`${styles.role} ${mode === 'customer' ? styles.roleActive : ''}`}
          aria-pressed={mode === 'customer'}
          onClick={() => pick('customer')}
        >
          {t.auth.asCustomer}
        </button>
        <button
          type="button"
          className={`${styles.role} ${mode === 'admin' ? styles.roleActive : ''}`}
          aria-pressed={mode === 'admin'}
          onClick={() => pick('admin')}
        >
          {t.auth.asAdmin}
        </button>
      </div>

      <section className="card">
        <form className="form" onSubmit={onSubmit}>
          <label htmlFor="login-email">{t.auth.email}</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="login-password">{t.auth.password}</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {mode === 'customer' ? (
            <div className={styles.row}>
              <Link href="/forgot-password">{t.auth.forgot}</Link>
            </div>
          ) : (
            <p className="field-hint">{t.auth.adminNote}</p>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="cta" disabled={busy}>
            {busy ? t.auth.loggingIn : t.auth.login}
          </button>
        </form>

        {mode === 'customer' && (
          <p className={styles.foot}>
            {t.auth.noAccount}{' '}
            <Link href="/register">{t.auth.register}</Link>
          </p>
        )}
      </section>
    </main>
  );
}
