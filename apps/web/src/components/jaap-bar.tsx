'use client';

import { useI18n } from '../app/providers';
import { useJaapPlayer } from '../lib/jaap-player';
import styles from './jaap-bar.module.css';

/**
 * The persistent "now chanting" bar. It lives outside the pages, so the audio
 * it controls keeps playing while you move around the site, and the count keeps
 * rising with it.
 */
export function JaapBar() {
  const { t } = useI18n();
  const { track, playing, count, toggle, stop } = useJaapPlayer();

  if (!track) return null;

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.bar} role="region" aria-label={t.player.nowPlaying}>
        <div className={styles.inner}>
          <span className={styles.title}>{track.title || t.player.chanting}</span>

          <span className={styles.count} aria-live="polite">
            <span className={styles.label}>{t.player.japaCount}</span>
            <strong className={styles.value}>{count}</strong>
          </span>

          <span className={styles.actions}>
            <button
              type="button"
              className={styles.btn}
              aria-label={playing ? t.player.pause : t.player.play}
              title={playing ? t.player.pause : t.player.play}
              onClick={toggle}
            >
              {playing ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              className={styles.btn}
              aria-label={t.player.stop}
              title={t.player.stop}
              onClick={stop}
            >
              ■
            </button>
          </span>
        </div>
      </div>
    </>
  );
}
