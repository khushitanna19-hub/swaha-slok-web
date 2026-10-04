'use client';

import { useState, type FormEvent } from 'react';
import { useI18n } from '../app/providers';

// Country dial codes for the phone field. Keep it short for the kundli flow —
// India +91 is default/first since the app's primary audience is Indian.
const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US/Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+61', label: 'Australia (+61)' },
] as const;

/**
 * The birth-details form. Shared by the desktop flow (`/generate`, which lands
 * on the full `/kundli` page) and the mobile flow (`/m`, which lands on the
 * condensed `/m/kundli` page) — so the fields and validation never drift.
 */
export function BirthForm({ resultPath = '/kundli' }: { resultPath?: string }) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [tob, setTob] = useState('');
  const [place, setPlace] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError(t.birthForm.consent);
      return;
    }
    if (!dob || !tob || !place) {
      setError(
        !dob
          ? t.birthForm.errors.dob
          : !tob
            ? t.birthForm.errors.tob
            : t.birthForm.errors.place,
      );
      return;
    }
    setError(null);
    const params = new URLSearchParams({ dob, tob, place });
    params.set('name', name);
    // Compose the dial code + local number into E.164 (e.g. +919876543210);
    // the API already accepts `+` + 10-15 digits.
    const localDigits = phone.replace(/\D/g, '');
    if (localDigits) params.set('phone', `${dialCode}${localDigits}`);
    window.location.href = `${resultPath}?${params.toString()}`;
  };

  return (
    <form onSubmit={onSubmit} className="form">
      <label htmlFor="name">{t.birthForm.name}</label>
      <input
        id="name"
        type="text"
        required
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label htmlFor="phone">{t.birthForm.phone}</label>
      <div className="phone-row">
        <select
          id="dial-code"
          className="dial-code"
          aria-label={t.birthForm.countryCode}
          value={dialCode}
          onChange={(e) => setDialCode(e.target.value)}
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      <p className="field-hint">{t.birthForm.phoneHint}</p>

      <label htmlFor="dob">{t.birthForm.dob}</label>
      <input
        id="dob"
        type="date"
        required
        value={dob}
        onChange={(e) => setDob(e.target.value)}
      />

      <label htmlFor="tob">{t.birthForm.tob}</label>
      <input
        id="tob"
        type="time"
        required
        value={tob}
        onChange={(e) => setTob(e.target.value)}
      />

      <label htmlFor="place">{t.birthForm.place}</label>
      <input
        id="place"
        type="text"
        required
        autoComplete="address-level2"
        value={place}
        onChange={(e) => setPlace(e.target.value)}
        placeholder="e.g. Jaipur / जयपुर"
      />

      <label className="consent">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        {t.birthForm.consent}
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="cta">
        {t.birthForm.submit}
      </button>
    </form>
  );
}
