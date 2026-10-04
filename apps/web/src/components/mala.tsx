'use client';

import { useEffect, useRef, useState } from 'react';
import { useJaapSync } from '../lib/jaap-sync';
import styles from './mala.module.css';

const BEADS = 108;
const CX = 120;
const CY = 120;
const R = 100;

/**
 * A 108-bead mala. One bead advances per completed repetition (jaap) of the
 * full recording. Without per-jaap timing markers we space the beads evenly
 * across the track — duration/108 — so the bead tracks the mantra as it plays.
 */
export function Mala({
  getProgress,
  label,
}: {
  /** 0..1 through the current track. */
  getProgress: () => number;
  label?: string;
}) {
  const [index, setIndex] = useState(0);
  const rafRef = useRef<number>(0);
  const { getProgress: getServerProgress } = useJaapSync();

  useEffect(() => {
    const tick = () => {
      // Prefer the server-side progress while the background jaap runs (audio
      // muted), so the beads keep advancing; otherwise follow the live audio.
      const server = getServerProgress();
      const p = server != null ? server : getProgress();
      const next = Math.min(BEADS - 1, Math.floor(p * BEADS));
      setIndex(next); // React bails out when the value is unchanged.
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [getProgress, getServerProgress]);

  const beads = [];
  for (let i = 0; i < BEADS; i++) {
    const angle = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
    const x = CX + R * Math.cos(angle);
    const y = CY + R * Math.sin(angle);
    const cls = i < index ? styles.done : i === index ? styles.active : styles.idle;
    beads.push(
      <circle
        key={i}
        cx={x}
        cy={y}
        r={i === index ? 5 : 3.2}
        className={cls}
      />,
    );
  }

  return (
    <div className={styles.wrap}>
      <svg
        viewBox="0 0 240 240"
        className={styles.svg}
        role="img"
        aria-label={label ? `${label} — ${index + 1} of ${BEADS}` : `${index + 1} of ${BEADS}`}
      >
        <circle cx={CX} cy={CY} r={R} className={styles.ring} />
        {beads}
      </svg>
      <div className={styles.meta}>
        <span className={styles.label}>{label}</span>
        <span className={styles.count}>
          {index + 1} / {BEADS}
        </span>
      </div>
    </div>
  );
}
