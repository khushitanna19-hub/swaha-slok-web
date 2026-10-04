'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CustomerAuthResponse, CustomerProfile } from '@swaha/contracts';
import { customerLogin, customerRegister } from './api';

const TOKEN_KEY = 'swaha_customer_token';
const PROFILE_KEY = 'swaha_customer';

interface CustomerAuthValue {
  customer: CustomerProfile | null;
  token: string | null;
  isAuthed: boolean;
  /** True once the stored session has been read on the client. */
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    password: string;
    name?: string;
  }) => Promise<void>;
  logout: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthValue | null>(null);

function readProfile(): CustomerProfile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as CustomerProfile) : null;
  } catch {
    return null;
  }
}

/** The stored token, for callers outside React (e.g. the API client). */
export function getCustomerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  // Starts signed out and hydrates from storage in an effect, so the server
  // and the first client render always agree.
  const [token, setToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setToken(window.localStorage.getItem(TOKEN_KEY));
    setCustomer(readProfile());
    setReady(true);
  }, []);

  const persist = useCallback((res: CustomerAuthResponse) => {
    window.localStorage.setItem(TOKEN_KEY, res.access_token);
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(res.customer));
    setToken(res.access_token);
    setCustomer(res.customer);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      persist(await customerLogin({ email, password }));
    },
    [persist],
  );

  const register = useCallback(
    async (input: { email: string; password: string; name?: string }) => {
      persist(await customerRegister(input));
    },
    [persist],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(PROFILE_KEY);
    setToken(null);
    setCustomer(null);
  }, []);

  const value = useMemo<CustomerAuthValue>(
    () => ({
      token,
      customer,
      isAuthed: Boolean(token),
      ready,
      login,
      register,
      logout,
    }),
    [token, customer, ready, login, register, logout],
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx)
    throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}
