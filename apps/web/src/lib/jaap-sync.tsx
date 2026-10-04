'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';

interface JaapSyncValue {
  /** Set the server-side progress (0..1) of the running background jaap. */
  setProgress: (progress: number | null) => void;
  /** The latest server-side progress, or null when no background jaap runs. */
  getProgress: () => number | null;
}

const JaapSyncContext = createContext<JaapSyncValue | null>(null);

export function useJaapSync() {
  const ctx = useContext(JaapSyncContext);
  if (!ctx) throw new Error('useJaapSync must be used within JaapSyncProvider');
  return ctx;
}

/**
 * Carries the background jaap's server-side progress to the mala animation, so
 * the beads keep advancing while the audio is muted/on the server. Uses a ref
 * so the rAF loop always reads the latest value without re-rendering.
 */
export function JaapSyncProvider({ children }: { children: ReactNode }) {
  const ref = useRef<number | null>(null);

  const setProgress = useCallback((progress: number | null) => {
    ref.current = progress;
  }, []);

  const getProgress = useCallback(() => ref.current, []);

  const value = useMemo(() => ({ setProgress, getProgress }), [setProgress, getProgress]);

  return <JaapSyncContext.Provider value={value}>{children}</JaapSyncContext.Provider>;
}
