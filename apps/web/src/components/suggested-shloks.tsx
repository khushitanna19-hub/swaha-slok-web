'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../app/providers';
import {
  getBeejAudioTracks,
  getRecommendations,
  getUnlockStatus,
  mediaUrl,
} from '../lib/api';
import type { BeejAudioTrack, RecommendationShlok } from '../lib/api';
import {
  focusAudio,
  holdsAudioFocus,
  pauseOnOtherFocus,
  releaseAudio,
} from '../lib/audio-focus';
import {
  beejMantraForNakshatra,
  beejMantraForSlug,
  beejSlugForTags,
} from '../lib/beej-mantras';
import ChantPlayer from './chant-player';
import UnlockWallpaper from './unlock-wallpaper';
import styles from './suggested-shloks.module.css';

type Status =
  | { kind: 'loading' }
  | { kind: 'error'; message?: string }
  | { kind: 'ready'; shloks: RecommendationShlok[] };

const PREVIEW_SECONDS = 15;

export default function SuggestedShloks({
  kundliId,
  userId,
  moonNakshatra,
}: {
  kundliId?: string;
  userId?: string;
  moonNakshatra?: string | null;
}) {
  const { t, locale } = useI18n();
  const isHi = locale === 'hi';
  // The user's own beej mantra (their Moon nakshatra). Shown as text when no
  // recording exists for that nakshatra yet.
  const ownBeej = beejMantraForNakshatra(moonNakshatra);
  // The published beej tracks — used to find the recording that belongs to each
  // suggested shlok's own nakshatra.
  const [tracks, setTracks] = useState<BeejAudioTrack[]>([]);
  const [status, setStatus] = useState<Status>(
    kundliId ? { kind: 'loading' } : { kind: 'ready', shloks: [] },
  );
  // Testing switch: with NEXT_PUBLIC_FREE_JAAP=true the full 108-jaap recording
  // plays without payment, so the whole flow can be exercised end to end.
  const freeJaap = process.env.NEXT_PUBLIC_FREE_JAAP === 'true';
  // Whether the customer has paid and this kundli's premium shlok is unlocked.
  const { unlocked: serverUnlocked, setTrue } = useUnlockedState(kundliId);
  const unlocked = freeJaap || serverUnlocked;

  useEffect(() => {
    if (!kundliId) return;
    let cancelled = false;
    setStatus({ kind: 'loading' });

    getRecommendations(kundliId)
      .then((res) => {
        if (!cancelled) setStatus({ kind: 'ready', shloks: res.shloks ?? [] });
      })
      .catch((e: Error) => {
        if (!cancelled) setStatus({ kind: 'error', message: e.message });
      });

    return () => {
      cancelled = true;
    };
  }, [kundliId]);

  // Load which recordings exist, so a newly built track goes live with no code
  // change or deploy.
  useEffect(() => {
    let cancelled = false;
    getBeejAudioTracks().then((list) => {
      if (!cancelled) setTracks(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status.kind === 'error') {
    return (
      <section className={styles.section} aria-live="polite">
        <h2 className={styles.heading}>{t.recommendation.suggestedShloks}</h2>
        <p className={styles.note} role="alert">
          {status.message ?? t.recommendation.error}
        </p>
      </section>
    );
  }

  if (status.kind === 'loading') {
    return (
      <section className={styles.section} aria-live="polite">
        <h2 className={styles.heading}>{t.recommendation.suggestedShloks}</h2>
        <p className={styles.note}>{t.recommendation.loading}</p>
      </section>
    );
  }

  // Suggestions are deduped by id, so the same shlok never shows twice.
  const seenIds = new Set<string>();
  const shloks = status.shloks.filter((s) =>
    seenIds.has(s.id) ? false : (seenIds.add(s.id), true),
  );

  // Each card plays the recording belonging to ITS OWN shlok's nakshatra, so a
  // card's title and its audio can never come from different mantras. When that
  // nakshatra has no recording yet, the card shows the mantra as text only —
  // another nakshatra's recording is never substituted.
  const cards = shloks.map((shlok) => {
    const slug = beejSlugForTags(shlok.tags);
    const track = slug ? (tracks.find((tr) => tr.slug === slug) ?? null) : null;
    const ref = slug ? beejMantraForSlug(slug) : null;
    return {
      shlok,
      audioUrl: track ? mediaUrl(track.url) : null,
      mantraText: ref?.beej_mantra ?? shlok.sanskrit ?? '',
      name: ref ? (isHi ? ref.nakshatra_hi : ref.nakshatra_en) : '',
    };
  });

  const label = t.recommendation.nakshatraMantraLabel;

  return (
    <section className={styles.section} aria-live="polite">
      <h2 className={styles.heading}>{t.recommendation.suggestedShloks}</h2>

      {/* No shlok for this chart yet — still show the user's OWN mantra, as
          text, rather than substituting another nakshatra's recording. */}
      {cards.length === 0 && ownBeej && (
        <ul className={styles.list}>
          <li className={styles.card}>
            <p className={styles.meta}>
              <span className={styles.metaLabel}>{label}:</span>{' '}
              {isHi ? ownBeej.nakshatra_hi : ownBeej.nakshatra_en}
            </p>
            <p className={styles.sanskrit} lang="sa">
              {ownBeej.beej_mantra}
            </p>
            <p className={styles.note}>{t.recommendation.recordingPending}</p>
          </li>
        </ul>
      )}

      {cards.length === 0 && !ownBeej && (
        <p className={styles.note}>{t.recommendation.empty}</p>
      )}

      {cards.length > 0 && (
        <>
          <ul className={styles.list}>
            {cards.map(({ shlok, audioUrl, mantraText, name }) => (
              <li className={styles.card} key={shlok.id}>
                {unlocked ? (
                  <ShlokCard
                    shlok={shlok}
                    audioUrl={audioUrl}
                    lines={mantraText.split('\n').filter(Boolean)}
                    label={label}
                    value={name}
                  />
                ) : (
                  <ShlokTeaser
                    audioUrl={audioUrl}
                    label={label}
                    value={name}
                    mantraText={mantraText}
                  />
                )}
              </li>
            ))}
          </ul>

          {/* Nothing to buy while the jaap is free for testing. */}
          {!freeJaap && (
            <UnlockWallpaper
              kundliId={kundliId}
              shlokId={shloks[0].id}
              userId={userId}
              onUnlocked={setTrue}
            />
          )}
        </>
      )}
    </section>
  );
}

function useUnlockedState(kundliId?: string) {
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    if (!kundliId) return;
    let cancelled = false;
    getUnlockStatus(kundliId)
      .then((s) => {
        if (!cancelled && s.unlocked) setUnlocked(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [kundliId]);
  const setTrue = useCallback(() => setUnlocked(true), []);
  return { unlocked, setTrue };
}

function ShlokCard({
  shlok,
  audioUrl,
  lines,
  label,
  value,
}: {
  shlok: RecommendationShlok;
  /** The 108-jaap recording of this shlok's own nakshatra, or null. */
  audioUrl: string | null;
  /** Lyric lines — the mantra of whatever `audioUrl` is playing. */
  lines: string[];
  /** e.g. "Nakshatra Mantra". */
  label: string;
  /** The nakshatra the label names. */
  value: string;
}) {
  const { t, locale } = useI18n();
  const isHi = locale === 'hi';

  const title = isHi ? shlok.title_hi : shlok.title_en;
  const meaning = isHi ? shlok.meaning_hi : shlok.meaning_en;
  const reason = isHi ? shlok.reason_hi : shlok.reason_en;
  const subtitle = value ? `${label}: ${value}` : label;

  return (
    <>
      {audioUrl ? (
        <ChantPlayer
          shlokId={shlok.id}
          src={audioUrl}
          title={title || shlok.title_en}
          subtitle={subtitle}
          lines={lines}
        />
      ) : (
        <>
          <h3 className={styles.title}>{title || shlok.title_en}</h3>
          {shlok.sanskrit && (
            <p className={styles.sanskrit} lang="sa" dir="ltr">
              {shlok.sanskrit}
            </p>
          )}
        </>
      )}

      {!audioUrl && shlok.transliteration && (
        <p className={styles.transliteration}>{shlok.transliteration}</p>
      )}

      {!audioUrl && meaning && <p className={styles.meaning}>{meaning}</p>}

      {reason && (
        <p className={styles.reason}>
          <span className={styles.metaLabel}>{t.recommendation.reason}:</span>{' '}
          {reason}
        </p>
      )}
    </>
  );
}

/**
 * Locked preview card — hides the file name and content. Plays the first
 * PREVIEW_SECONDS of the recording from the very beginning, so the customer
 * actually hears a sample, and shows the unlock CTA.
 */
function ShlokTeaser({
  audioUrl,
  label,
  value,
  mantraText,
}: {
  audioUrl: string | null;
  /** e.g. "Nakshatra Mantra". */
  label: string;
  /** The nakshatra the label names. */
  value: string;
  /** The mantra of the recording this card plays. */
  mantraText: string;
}) {
  const { t } = useI18n();
  const audioRef = useRef<HTMLAudioElement>(null);

  // Locked previews obey the page-wide single-instance rule too: several
  // teasers can be on screen at once, and none of them may overlap with each
  // other or with the beej / shlok players.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlay = () => {
      if (!holdsAudioFocus(el)) focusAudio(el);
      // The preview is a fixed window from the start; restart it rather than
      // resuming at the cut-off point, which would look like a dead player.
      if (el.currentTime >= PREVIEW_SECONDS) el.currentTime = 0;
    };
    const onPause = () => releaseAudio(el);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    const stopFocusWatch = pauseOnOtherFocus(el);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      stopFocusWatch();
      releaseAudio(el);
    };
  }, [audioUrl]);

  return (
    <div className={styles.card}>
      {/*
        Names the recording this card plays — never the shlok's file name, title
        or lyrics, so the locked audio stays unidentified. The mantra printed
        below is the one actually chanted in that recording.
      */}
      <p className={styles.meta}>
        <span className={styles.metaLabel}>{label}:</span>
        {value ? ` ${value}` : ''}
      </p>
      {mantraText && (
        <p className={styles.sanskrit} lang="sa">
          {mantraText}
        </p>
      )}
      {audioUrl ? (
        <p className={styles.note}>
          🔒 Preview (15s) — full shlok unlocks after payment.
        </p>
      ) : (
        <p className={styles.note}>{t.recommendation.recordingPending}</p>
      )}
      {audioUrl && (
        <div className={styles.audio} aria-label="Locked audio preview">
          {/*
            The audio element is exposed purely for a short teaser. We stop it
            after PREVIEW_SECONDS and hide any identifying file name.
          */}
          <audio
            ref={audioRef}
            controls
            preload="metadata"
            src={audioUrl}
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime > PREVIEW_SECONDS) {
                e.currentTarget.pause();
              }
            }}
          />
        </div>
      )}
      <p className={styles.cta} role="button" tabIndex={0}>
        Pay ₹99/- to unlock the shlok that can solve your problem
      </p>
    </div>
  );
}
