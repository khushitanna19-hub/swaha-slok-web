import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, IconButton, Slider, Stack, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Replay10Icon from '@mui/icons-material/Replay10';
import Forward10Icon from '@mui/icons-material/Forward10';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

/** Seconds nudged by the rewind / forward (-/+ 10s) buttons. */
const SKIP_MS = 10_000;

// Single-instance playback bus, shared across every AudioPlayer on the page.
// We coordinate through a DOM-global holder + a CustomEvent on `window` so it
// works even across separate module/bundle copies (dev tooling / Fast Refresh
// can create multiple module instances). Starting any audio pauses whatever
// else is playing first — two players never overlap.
const GLOBAL_KEY = '__swaha_audio_current';
const FOCUS_EVENT = 'swaha-audio-focus';

type AudioHolder = { el: HTMLAudioElement | null };

function globalHolder(): AudioHolder {
  const g = globalThis as typeof globalThis & { [key: string]: unknown };
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = { el: null };
  }
  return g[GLOBAL_KEY] as AudioHolder;
}

function focusAudio(el: HTMLAudioElement) {
  const holder = globalHolder();
  if (holder.el && holder.el !== el && !holder.el.paused) {
    holder.el.pause();
  }
  holder.el = el;
  window.dispatchEvent(new CustomEvent(FOCUS_EVENT, { detail: el }));
}

function fmtTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '0:00';
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

/**
 * Custom audio player with play/pause, ±10s rewind/forward, a draggable seek
 * bar, and a volume slider. Uses a hidden <audio> element for playback while
 * rendering its own controls (the native `<audio controls>` only offers a
 * basic seek bar — no fast-forward/rewind buttons).
 */
export function AudioPlayer({ src }: { src: string | null | undefined }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reflect playback progress (throttled naturally by timeupdate) and keep the
  // single-instance bus in sync so two players never overlap.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlay = () => {
      setPlaying(true);
      setBuffering(false);
      const holder = globalHolder();
      if (holder.el !== el) {
        focusAudio(el);
      } else {
        holder.el = el;
      }
    };
    const onPause = () => {
      setPlaying(false);
      setBuffering(false);
      const holder = globalHolder();
      if (holder.el === el) holder.el = null;
    };
    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);
    const onTime = () => setCurrent(el.currentTime);
    const onLoad = () => {
      setDuration(el.duration || 0);
      setFailed(false);
    };
    const onEnd = () => {
      setPlaying(false);
      setBuffering(false);
      setCurrent(el.duration || 0);
      const holder = globalHolder();
      if (holder.el === el) holder.el = null;
    };
    // Another player (from any module copy) took focus — pause ours.
    const onFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail !== el && !el.paused) {
        el.pause();
      }
    };
    const onError = () => setFailed(true);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onLoad);
    el.addEventListener('durationchange', onLoad);
    el.addEventListener('ended', onEnd);
    el.addEventListener('error', onError);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('canplay', onCanPlay);
    window.addEventListener(FOCUS_EVENT, onFocusEvent);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onLoad);
      el.removeEventListener('durationchange', onLoad);
      el.removeEventListener('ended', onEnd);
      el.removeEventListener('error', onError);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('canplay', onCanPlay);
      window.removeEventListener(FOCUS_EVENT, onFocusEvent);
      const holder = globalHolder();
      if (holder.el === el) holder.el = null;
    };
  }, []);

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      // Never overlap: pause whatever else is playing first.
      focusAudio(el);
      setBuffering(true);
      el.play()
        .then(() => setBuffering(false))
        .catch(() => {
          setBuffering(false);
          setFailed(true);
        });
    } else {
      el.pause();
      setBuffering(false);
    }
  }, []);

  const skip = useCallback((amountMs: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.min(
      Math.max(0, el.currentTime + amountMs / 1000),
      el.duration || el.currentTime + amountMs / 1000,
    );
  }, []);

  const onSeek = useCallback((_: Event, value: number | number[]) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Array.isArray(value) ? value[0] : value;
    setCurrent(el.currentTime);
  }, []);

  const onVolume = useCallback(
    (_: Event, value: number | number[]) => {
      const el = audioRef.current;
      if (!el) return;
      const v = Array.isArray(value) ? value[0] : value;
      el.volume = v;
      el.muted = v === 0;
      setVolume(v);
      setMuted(v === 0);
    },
    [],
  );

  const toggleMute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }, []);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        flexWrap: 'wrap',
        width: '100%',
        minWidth: 220,
      }}
    >
      {/* Hidden underlying audio element drives playback. */}
      <audio ref={audioRef} src={src ?? undefined} preload="metadata" />

      <Tooltip title={buffering ? 'Loading' : playing ? 'Pause' : 'Play'}>
        <IconButton
          aria-label={playing ? 'Pause' : buffering ? 'Loading' : 'Play'}
          aria-busy={buffering}
          color="primary"
          size="small"
          onClick={togglePlay}
        >
          {buffering ? (
            <CircularProgress size={20} />
          ) : playing ? (
            <PauseIcon />
          ) : (
            <PlayArrowIcon />
          )}
        </IconButton>
      </Tooltip>

      <Tooltip title="Rewind 10s">
        <IconButton
          aria-label="Rewind 10 seconds"
          size="small"
          onClick={() => skip(-SKIP_MS)}
        >
          <Replay10Icon />
        </IconButton>
      </Tooltip>

      <Tooltip title="Forward 10s">
        <IconButton
          aria-label="Forward 10 seconds"
          size="small"
          onClick={() => skip(SKIP_MS)}
        >
          <Forward10Icon />
        </IconButton>
      </Tooltip>

      <Box sx={{ flex: '1 1 120px', minWidth: 120, px: 1 }}>
        <Slider
          aria-label="Seek"
          size="small"
          min={0}
          max={duration || 100}
          value={Math.min(current, duration || 100)}
          onChange={onSeek}
          disabled={!duration}
        />
      </Box>

      <Typography variant="caption" sx={{ minWidth: 76, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {fmtTime(current)} / {fmtTime(duration)}
      </Typography>

      <Tooltip title={muted ? 'Unmute' : 'Mute'}>
        <IconButton
          aria-label={muted ? 'Unmute' : 'Mute'}
          size="small"
          onClick={toggleMute}
        >
          {muted || volume === 0 ? <VolumeOffIcon /> : <VolumeUpIcon />}
        </IconButton>
      </Tooltip>

      <Box sx={{ width: 80 }}>
        <Slider
          aria-label="Volume"
          size="small"
          min={0}
          max={100}
          value={muted || volume === 0 ? 0 : Math.round(volume * 100)}
          onChange={onVolume}
        />
      </Box>

      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
        {failed && (
          <Typography variant="caption" color="error" sx={{ whiteSpace: 'nowrap' }}>
            Audio unavailable
          </Typography>
        )}
      </Stack>
    </Box>
  );
}