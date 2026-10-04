'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '../app/providers';
import { useJaapPlayer } from '../lib/jaap-player';
import { useJaapSync } from '../lib/jaap-sync';
import {
  getJaapStatus,
  startJaap,
  stopJaap,
  type JaapStatus as JaapStatusType,
} from '../lib/api';

/**
 * The background jaap. It is a silent server-side counter: "Start" mutes any
 * audible playback and begins the count, which keeps running after the visitor
 * closes the page.
 */
export function JaapStatus({ kundliId }: { kundliId?: string }) {
  const { t } = useI18n();
  const { mute } = useJaapPlayer();
  const { setProgress } = useJaapSync();
  const [status, setStatus] = useState<JaapStatusType | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!kundliId) return;
    let cancelled = false;
    const load = () =>
      getJaapStatus(kundliId)
        .then((s) => {
          if (!cancelled) {
            setStatus(s);
            setProgress(s.status === 'running' ? (s.progress ?? null) : null);
          }
        })
        .catch(() => {
          /* ignore */
        });
    load();
    const timer = setInterval(load, 3000);
    return () => {
      cancelled = true;
      clearInterval(timer);
      setProgress(null);
    };
  }, [kundliId, setProgress]);

  if (!kundliId) return null;

  const running = status?.started && status.status === 'running';

  const onStart = () => {
    mute(); // the background jaap is silent — no audible playback
    setBusy(true);
    void startJaap(kundliId)
      .then(() => getJaapStatus(kundliId))
      .then(setStatus)
      .catch(() => {
        /* ignore */
      })
      .finally(() => setBusy(false));
  };

  const onStop = () => {
    setBusy(true);
    void stopJaap(kundliId)
      .then(() => getJaapStatus(kundliId))
      .then(setStatus)
      .catch(() => {
        /* ignore */
      })
      .finally(() => setBusy(false));
  };

  if (!status?.started) {
    return (
      <div>
        <button type="button" className="cta" onClick={onStart} disabled={busy}>
          {t.jaap.start}
        </button>
        <p className="field-hint">{t.jaap.startNote}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="hero-sub">
        {status.status === 'completed' ? t.jaap.completed : t.jaap.running}{' '}
        <strong>{status.count ?? 0}</strong> {t.jaap.of}{' '}
        <strong>{status.target ?? 0}</strong>
      </p>
      {running && (
        <button type="button" className="link-btn" onClick={onStop} disabled={busy}>
          {t.jaap.stop}
        </button>
      )}
    </div>
  );
}
