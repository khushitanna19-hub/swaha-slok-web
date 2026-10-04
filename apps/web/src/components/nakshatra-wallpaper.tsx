'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '../app/providers';
import { getWallpaper, mediaUrl, type WallpaperResponse } from '../lib/api';

/** The nakshatra wallpaper, generated on first request (then cached). */
export function NakshatraWallpaper({ nakshatra }: { nakshatra?: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<WallpaperResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!nakshatra) return;
    let cancelled = false;
    setState(null);
    setFailed(false);
    getWallpaper(nakshatra)
      .then((w) => {
        if (!cancelled) setState(w);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [nakshatra]);

  if (!nakshatra) return null;

  if (state?.url) {
    return (
      <img
        src={mediaUrl(state.url) ?? undefined}
        alt={t.wallpaper.alt}
        style={{ width: '100%', borderRadius: 12, display: 'block' }}
      />
    );
  }

  if (failed) {
    return (
      <p className="error" role="alert">
        {t.wallpaper.failed}
      </p>
    );
  }

  if (state?.error) {
    return <p className="hero-sub">{t.wallpaper.notConfigured}</p>;
  }

  return <p className="hero-sub">{t.wallpaper.generating}</p>;
}
