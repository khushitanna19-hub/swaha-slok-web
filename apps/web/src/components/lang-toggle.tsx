'use client';

import { useI18n } from '../app/providers';
import type { Locale } from '@swaha/i18n';

export function LangToggle() {
  const { locale, setLocale } = useI18n();
  const toggle = () => setLocale(locale === 'en' ? 'hi' : 'en');
  return (
    <button
      type="button"
      onClick={toggle}
      className="lang-toggle"
      aria-label={locale === 'en' ? 'Switch to Hindi' : 'Switch to English'}
    >
      {locale === 'en' ? 'हिंदी' : 'English'}
    </button>
  );
}
