import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AdminRole } from '@swaha/contracts';
import { api } from '../lib/api';

interface AuthState {
  token: string | null;
  email: string | null;
  role: AdminRole | null;
}

interface AuthContextValue extends AuthState {
  isAuthed: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * The customer site authenticates an admin and hands the session over in the
 * URL fragment (a different origin cannot write our localStorage). Read it
 * once, store it under the normal keys, and strip it from the address bar.
 */
function readHandoff(): Partial<AuthState> {
  const raw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : '';
  if (!raw) return {};

  const params = new URLSearchParams(raw);
  const token = params.get('access_token');
  if (!token) return {};

  const email = params.get('email');
  const role = params.get('role') as AdminRole | null;

  localStorage.setItem('cms_token', token);
  if (email) localStorage.setItem('cms_email', email);
  if (role) localStorage.setItem('cms_role', role);
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`,
  );

  return { token, email, role };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const handoff = readHandoff();
    return {
      token: handoff.token ?? localStorage.getItem('cms_token'),
      email: handoff.email ?? localStorage.getItem('cms_email'),
      role:
        handoff.role ??
        ((localStorage.getItem('cms_role') as AdminRole | null) ?? null),
    };
  });

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('cms_token', res.access_token);
    localStorage.setItem('cms_email', res.admin.email);
    localStorage.setItem('cms_role', res.admin.role);
    setState({ token: res.access_token, email: res.admin.email, role: res.admin.role });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_email');
    localStorage.removeItem('cms_role');
    setState({ token: null, email: null, role: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, isAuthed: !!state.token, login, logout }),
    [state, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
