'use client';

import './globals.css';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { en, hi, type Dict, type Locale } from '@swaha/i18n';
import { CustomerAuthProvider } from '../lib/customer-auth';

interface I18nContextValue {
  locale: Locale;
  t: Dict;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const value = useMemo<I18nContextValue>(
    () => ({ locale, t: locale === 'hi' ? hi : en, setLocale }),
    [locale],
  );
  return (
    <I18nContext.Provider value={value}>
      <CustomerAuthProvider>{children}</CustomerAuthProvider>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
