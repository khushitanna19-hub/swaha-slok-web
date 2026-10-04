'use client';

import { useState, type FormEvent } from 'react';
import { useI18n } from '../app/providers';
import { createContact } from '../lib/api';
import { CONTACT } from '../lib/site-config';
import styles from './contact-section.module.css';

export function ContactSection() {
  const { t } = useI18n();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      message.trim().length < 4 ||
      (!phone.trim() && !email.trim())
    ) {
      setError(t.contact.required);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await createContact({
        name: name.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.contact.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className={styles.section}
      aria-labelledby="contact-title"
    >
      <div className={styles.layout}>
        <div>
          <h2 id="contact-title">{t.contact.title}</h2>
          <p className={styles.lead}>{t.contact.subtitle}</p>

          <ul className={styles.details}>
            <li>
              <span className={styles.label}>{t.contact.email}</span>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <span className={styles.label}>{t.contact.phone}</span>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <span className={styles.label}>{t.contact.location}</span>
              <span>{CONTACT.location}</span>
            </li>
          </ul>
        </div>

        <div>
          {submitted ? (
            <div className={styles.success} role="status">
              <h3>{t.contact.successTitle}</h3>
              <p>{t.contact.successText}</p>
            </div>
          ) : (
            <form className={styles.form} onSubmit={onSubmit} noValidate>
              <h3>{t.contact.formTitle}</h3>

              <div className="field">
                <label htmlFor="contact-name">{t.contact.name}</label>
                <input
                  id="contact-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="contact-phone">{t.contact.phoneField}</label>
                <input
                  id="contact-phone"
                  className="input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="contact-email">{t.contact.emailField}</label>
                <input
                  id="contact-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <p className="hint">{t.contact.contactHint}</p>
              </div>

              <div className="field">
                <label htmlFor="contact-message">{t.contact.message}</label>
                <textarea
                  id="contact-message"
                  className="textarea"
                  placeholder={t.contact.messagePlaceholder}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn--primary"
                aria-disabled={submitting}
              >
                {submitting ? t.contact.submitting : t.contact.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
