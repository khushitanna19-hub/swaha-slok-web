'use client';

import { useCallback } from 'react';
import { useI18n } from '../app/providers';
import { useJaapPlayer } from '../lib/jaap-player';
import { recordPlay } from '../lib/api';
import LyricsScreen from './lyrics-screen';
import { Mala } from './mala';
import styles from './chant-player.module.css';

/**
 * The chant card: the synced lyrics screen plus a play/pause control.
 *
 * Playback itself belongs to the site-wide jaap player (see
 * `lib/jaap-player.tsx`), so once started the audio and its counter outlive
 * this card and keep going as the visitor moves between pages.
 */
export default function ChantPlayer({
  shlokId,
  src,
  title,
  subtitle,
  lines,
}: {
  shlokId: string;
  src: string | null | undefined;
  title?: string;
  subtitle?: string;
  /** Lyric lines (usually the shlok's sanskrit split by line). */
  lines?: string[];
}) {
  const { t } = useI18n();
  const { track, playing, count, play, toggle, progress } = useJaapPlayer();

  const isCurrent = Boolean(src) && track?.key === src;
  const isPlayingThis = isCurrent && playing;

  // Lyrics follow the audio only while THIS track is the one playing.
  const getPlaybackProgress = useCallback(
    () => (isCurrent ? progress() : 0),
    [isCurrent, progress],
  );

  const onToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!src) return;
      if (isCurrent) {
        toggle();
        return;
      }
      play({
        key: src,
        src,
        shlokId,
        title,
        subtitle,
        lines: lines ?? [],
      });
      // Track the play (signed-in customers only; fire-and-forget).
      void recordPlay({ audio_url: src, shlok_id: shlokId });
    },
    [src, isCurrent, toggle, play, shlokId, title, subtitle, lines],
  );

  return (
    <div className={styles.chantCard}>
      <LyricsScreen
        title={title}
        subtitle={subtitle}
        lines={lines ?? []}
        getPlaybackProgress={getPlaybackProgress}
      />

      <Mala getProgress={getPlaybackProgress} label={title} />

      <div className={styles.player}>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.playBtn}
            aria-label={isPlayingThis ? t.player.pause : t.player.play}
            disabled={!src}
            onClick={onToggle}
          >
            {isPlayingThis ? '❚❚' : '▶'}
          </button>
        </div>

        {isCurrent && (
          <p className={styles.syncNote}>
            {t.player.japaCount}: <strong>{count}</strong> · {t.player.looping}
          </p>
        )}

        {!src && (
          <p className={styles.error} role="alert">
            {t.player.audioUnavailable}
          </p>
        )}
      </div>
    </div>
  );
}
