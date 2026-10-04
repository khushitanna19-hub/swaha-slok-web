'use client';

import { useRef } from 'react';
import styles from './star-rating.module.css';

const STARS = [1, 2, 3, 4, 5];

interface StarRatingProps {
  value: number;
  /** Read-only display (uses role="img"); omit to make it interactive. */
  readOnly?: boolean;
  onChange?: (value: number) => void;
  label: string;
  outOf?: string;
}

export function StarRating({
  value,
  readOnly = false,
  onChange,
  label,
  outOf = 'out of 5',
}: StarRatingProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  if (readOnly) {
    return (
      <span
        className={styles.readonly}
        role="img"
        aria-label={`${label}: ${value} ${outOf}`}
      >
        {STARS.map((star) => (
          <span
            key={star}
            aria-hidden="true"
            className={star <= value ? styles.on : styles.off}
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  const move = (next: number) => {
    const clamped = Math.min(5, Math.max(1, next));
    onChange?.(clamped);
    refs.current[clamped - 1]?.focus();
  };

  return (
    <span className={styles.group} role="radiogroup" aria-label={label}>
      {STARS.map((star) => (
        <button
          key={star}
          ref={(el) => {
            refs.current[star - 1] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${outOf}`}
          tabIndex={value === star || (value === 0 && star === 1) ? 0 : -1}
          className={`${styles.star} ${star <= value ? styles.starOn : styles.starOff}`}
          onClick={() => onChange?.(star)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              move(value + 1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              move(value - 1);
            } else if (e.key === 'Home') {
              e.preventDefault();
              move(1);
            } else if (e.key === 'End') {
              e.preventDefault();
              move(5);
            }
          }}
        >
          <span aria-hidden="true">★</span>
        </button>
      ))}
    </span>
  );
}
