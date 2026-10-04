'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './lyrics-screen.module.css';

/**
 * Lyrics mini-screen — shown where the shlok card heading sits.
 *
 * A looping background video plays behind the lyrics, with the current lyric
 * line highlighted in sync with the audio's playback position. Because each
 * recommended shlok has a different duration, the lyric lines are distributed
 * evenly across the track: the active line = floor(progress × lines.length),
 * so lyrics always stay in sync regardless of the loop length.
 *
 * Drop your own looping mp4 at  apps/web/public/lyrics-bg.mp4  to replace the
 * built-in animated gradient fallback (used when the video isn't present).
 */
export default function LyricsScreen({
  lines,
  title,
  subtitle,
  getPlaybackProgress,
}: {
  /** Lyric lines (usually the shlok's sanskrit split by line). */
  lines: string[];
  /** Heading shown at the top of the mini-screen (e.g. shlok title). */
  title?: string;
  subtitle?: string;
  /** Returns 0..1 audio progress (currentTime / duration). Called on a ticker. */
  getPlaybackProgress: () => number;
}) {
  // Track playback progress on a lightweight interval so the highlighted line
  // follows the audio without heavy per-event rendering.
  const [progress, setProgress] = useState(0);
  const [videoReady, setVideoReady] = useState(true);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    tickRef.current = window.setInterval(() => {
      setProgress(getPlaybackProgress());
    }, 250);
    return () => {
      if (tickRef.current !== null) window.clearInterval(tickRef.current);
    };
  }, [getPlaybackProgress]);

  const safeLines = useMemo(
    () => lines.map((l) => l.trim()).filter(Boolean),
    [lines],
  );

  const activeIndex =
    safeLines.length === 0
      ? 0
      : Math.min(
          safeLines.length - 1,
          Math.max(0, Math.floor(progress * safeLines.length)),
        );

  return (
    <div className={styles.screen} role="img" aria-label={title ?? 'Lyrics'}>
      {/* Looping background video (user-provided). Falls back to a gradient. */}
      <video
        className={styles.bgVideo}
        src="/lyrics-bg.mp4"
        loop
        muted
        playsInline
        autoPlay
        aria-hidden="true"
        onError={() => setVideoReady(false)}
      />
      {!videoReady && <div className={styles.bgFallback} aria-hidden="true" />}

      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        <div className={styles.lyrics}>
          {safeLines.map((line, i) => (
            <p
              key={i}
              className={
                i === activeIndex
                  ? `${styles.lyricLine} ${styles.active}`
                  : styles.lyricLine
              }
              aria-current={i === activeIndex ? 'true' : undefined}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}