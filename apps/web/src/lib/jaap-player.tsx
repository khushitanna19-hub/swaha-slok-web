'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { beaconCount, createSession, updateCount } from './api';
import { focusAudio, pauseOnOtherFocus, releaseAudio } from './audio-focus';

export interface JaapTrack {
  /** Unique per source — asking for the same key resumes instead of restarting. */
  key: string;
  src: string;
  shlokId?: string;
  title?: string;
  subtitle?: string;
  lines?: string[];
}

interface JaapPlayerValue {
  track: JaapTrack | null;
  playing: boolean;
  count: number;
  play: (track: JaapTrack) => void;
  toggle: () => void;
  stop: () => void;
  /** Silence any audible playback (used by the background jaap). */
  mute: () => void;
  /** 0..1 through the current track, for the synced lyrics screen. */
  progress: () => number;
}

const JaapPlayerContext = createContext<JaapPlayerValue | null>(null);

export function useJaapPlayer() {
  const ctx = useContext(JaapPlayerContext);
  if (!ctx) throw new Error('useJaapPlayer must be used within JaapPlayerProvider');
  return ctx;
}

/**
 * One audio element for the whole site, mounted above the pages so playback
 * survives navigation.
 *
 * The counter is tied to completed playthroughs: the native `loop` attribute is
 * deliberately NOT used, because with it `ended` never fires and the count
 * would never move. Instead `ended` increments the count, syncs it, and starts
 * the track again — so the audio and the count keep going until stopped.
 */
export function JaapPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<JaapTrack | null>(null);
  const countRef = useRef(0);
  const codeRef = useRef<string | null>(null);
  const syncingRef = useRef(false);

  const [track, setTrack] = useState<JaapTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState(0);

  const sync = useCallback(async (value: number) => {
    const code = codeRef.current;
    if (!code || syncingRef.current) return;
    syncingRef.current = true;
    try {
      await updateCount(code, value);
    } catch {
      /* the next completed loop retries */
    } finally {
      syncingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onPlay = () => {
      setPlaying(true);
      focusAudio(el);
    };
    const onPause = () => {
      setPlaying(false);
      releaseAudio(el);
    };
    const onEnded = () => {
      // A full playthrough finished: one more count, then keep going.
      const next = countRef.current + 1;
      countRef.current = next;
      setCount(next);
      void sync(next);
      void el.play().catch(() => {});
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    const stopFocusWatch = pauseOnOtherFocus(el);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      stopFocusWatch();
      releaseAudio(el);
    };
  }, [sync]);

  // Flush the final count when the page goes away.
  useEffect(() => {
    const flush = () => {
      const code = codeRef.current;
      if (code && countRef.current > 0) beaconCount(code, countRef.current);
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const play = useCallback((next: JaapTrack) => {
    const el = audioRef.current;
    if (!el) return;

    if (trackRef.current?.key !== next.key) {
      trackRef.current = next;
      setTrack(next);
      countRef.current = 0;
      setCount(0);
      codeRef.current = null;
      el.src = next.src;
      el.load();

      if (next.shlokId) {
        createSession(next.shlokId)
          .then((s) => {
            if (trackRef.current?.key === next.key) codeRef.current = s.short_code;
          })
          .catch(() => {
            /* counts stay local if a session cannot be created */
          });
      }
    }

    el.muted = false;
    void el.play().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => {});
    else el.pause();
  }, []);

  const stop = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    trackRef.current = null;
    setTrack(null);
    countRef.current = 0;
    setCount(0);
    codeRef.current = null;
  }, []);

  const mute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = true;
    el.pause();
  }, []);

  const progress = useCallback(() => {
    const el = audioRef.current;
    if (!el || !el.duration) return 0;
    return Math.min(1, el.currentTime / el.duration);
  }, []);

  const value = useMemo<JaapPlayerValue>(
    () => ({ track, playing, count, play, toggle, stop, mute, progress }),
    [track, playing, count, play, toggle, stop, mute, progress],
  );

  return (
    <JaapPlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="metadata" hidden />
    </JaapPlayerContext.Provider>
  );
}
