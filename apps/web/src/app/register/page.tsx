'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useI18n } from '../providers';
import { useCustomerAuth } from '../../lib/customer-auth';
import styles from '../../components/auth.module.css';
import '../page.css';

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { register } = useCustomerAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(t.auth.invalidEmail);
      return;
    }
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
      await register({
        email: email.trim(),
        password,
        name: name.trim() || undefined,
      });
      router.push('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
      setBusy(false);
    }
  };

  return (
    <main id="main" className="page page--form">
      <section className="hero">
        <h1>{t.auth.registerTitle}</h1>
        <p className="hero-sub">{t.auth.registerSub}</p>
      </section>

      <section className="card">
        <form className="form" onSubmit={onSubmit}>
          <label htmlFor="reg-name">{t.auth.nameOptional}</label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label htmlFor="reg-email">{t.auth.email}</label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="reg-password">{t.auth.password}</label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label htmlFor="reg-confirm">{t.auth.confirmPassword}</label>
          <input
            id="reg-confirm"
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
            {busy ? t.auth.registering : t.auth.register}
          </button>
        </form>

        <p className={styles.foot}>
          {t.auth.haveAccount} <Link href="/login">{t.auth.login}</Link>
        </p>
      </section>
    </main>
  );
}
