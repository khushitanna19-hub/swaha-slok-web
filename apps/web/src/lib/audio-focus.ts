// Single-instance playback bus: only one audio element on the page may play at
// a time, so every playback surface claims focus before starting and gives it
// up when it pauses.
//
// The holder lives on `window` rather than in module scope on purpose: in dev a
// module can be instantiated more than once, which would give each copy its own
// idea of the "current" element and let two tracks play at once.

const GLOBAL_KEY = '__swaha_audio_current';
export const AUDIO_FOCUS_EVENT = 'swaha-audio-focus';

type AudioHolder = { el: HTMLAudioElement | null };

function holder(): AudioHolder {
  const g = globalThis as typeof globalThis & Record<string, unknown>;
  if (!g[GLOBAL_KEY]) g[GLOBAL_KEY] = { el: null };
  return g[GLOBAL_KEY] as AudioHolder;
}

/** Claim audio focus for `el`, pausing whatever held it before. */
export function focusAudio(el: HTMLAudioElement): void {
  const h = holder();
  if (h.el && h.el !== el && !h.el.paused) h.el.pause();
  h.el = el;
  window.dispatchEvent(new CustomEvent(AUDIO_FOCUS_EVENT, { detail: el }));
}

/** Give up focus, but only if `el` is the element currently holding it. */
export function releaseAudio(el: HTMLAudioElement): void {
  const h = holder();
  if (h.el === el) h.el = null;
}

/** Whether `el` is the element that last claimed focus. */
export function holdsAudioFocus(el: HTMLAudioElement): boolean {
  return holder().el === el;
}

/** Pause `el` whenever another element claims focus. Returns an unsubscribe. */
export function pauseOnOtherFocus(el: HTMLAudioElement): () => void {
  const onFocus = (e: Event) => {
    const focused = (e as CustomEvent).detail;
    if (focused !== el && !el.paused) el.pause();
  };
  window.addEventListener(AUDIO_FOCUS_EVENT, onFocus);
  return () => window.removeEventListener(AUDIO_FOCUS_EVENT, onFocus);
}
