'use client';

import styles from './north-indian-chart.module.css';

/**
 * Houses are being added to the kundli response by the API in parallel
 * (`house: 1..12`, `grahas: string[]`). `@swaha/contracts` doesn't carry the
 * field yet, so this local type lets the component compile and render against
 * the incoming shape without touching the shared contracts package.
 */
export interface NorthIndianHouse {
  house: number;
  grahas?: string[];
}

const GRAHA_SHORT: Record<string, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
  Uranus: 'Ur',
  Neptune: 'Ne',
  Pluto: 'Pl',
};

function shortLabel(graha: string): string {
  if (GRAHA_SHORT[graha]) return GRAHA_SHORT[graha];
  // Fallback for full names or unexpected spellings (e.g. "SUN").
  const normalized = Object.keys(GRAHA_SHORT).find(
    (k) => k.toLowerCase() === graha.toLowerCase(),
  );
  if (normalized) return GRAHA_SHORT[normalized];
  return graha.length > 2 ? graha.slice(0, 2) : graha;
}

/** Rashi names in the API's order (RASHIS in the API's kundli/vedic.ts). */
const RASHI_NAMES = [
  'Mesha (Aries)',
  'Vrishabha (Taurus)',
  'Mithuna (Gemini)',
  'Karka (Cancer)',
  'Simha (Leo)',
  'Kanya (Virgo)',
  'Tula (Libra)',
  'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)',
  'Makara (Capricorn)',
  'Kumbha (Aquarius)',
  'Meena (Pisces)',
];

/** Houses 1..12; each maps to its fixed region via the CSS module. */
const HOUSE_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** True for the four cardinal houses that form the central diamonds. */
const CARDINAL = new Set([1, 4, 7, 10]);

export default function NorthIndianChart({
  houses = [],
  lagna,
  caption,
  degrees,
}: {
  houses?: NorthIndianHouse[];
  lagna?: string;
  /** Optional caption text shown above the chart (e.g. i18n "Lagna"). */
  caption?: string;
  /** Graha name → degrees within its rashi, printed beside the abbreviation. */
  degrees?: Record<string, number>;
}) {
  const byHouse = new Map<number, string[]>();
  for (const h of houses) {
    if (h && typeof h.house === 'number' && h.house >= 1 && h.house <= 12) {
      byHouse.set(h.house, (h.grahas ?? []).slice());
    }
  }

  // No data at all → render nothing (graceful empty state).
  if (byHouse.size === 0 && !lagna) return null;

  // A North Indian chart prints the RASHI number in each bhava — the house
  // positions are fixed, the rashi occupying them is not. This mirrors the
  // API's chart SVG; fall back to the house number if the lagna is unknown.
  const lagnaIdx = lagna ? RASHI_NAMES.indexOf(lagna) : -1;
  const rashiNo = (house: number) =>
    lagnaIdx >= 0 ? ((lagnaIdx + house - 1) % 12) + 1 : house;

  return (
    <div className={styles.wrap}>
      {(lagna || caption) && (
        <p className={styles.caption}>
          {caption ? `${caption}: ` : ''}
          {lagna}
        </p>
      )}

      <div
        className={styles.board}
        role="img"
        aria-label={
          caption ? `${caption}: ${lagna ?? ''}` : 'North Indian kundli chart'
        }
      >
        {/* House fills first, so the SVG grid lines paint above them. */}
        {HOUSE_ORDER.map((n) => {
          const isCardinal = CARDINAL.has(n);
          return (
            <div
              key={n}
              className={`${styles.house} ${styles[`h${n}`]}${
                isCardinal ? ` ${styles.cardinal}` : ` ${styles.side}`
              }`}
              data-house={n}
            />
          );
        })}

        <svg
          className={styles.gridSvg}
          viewBox="0 0 400 400"
          aria-hidden="true"
          focusable="false"
        >
          {/* Outer square */}
          <polygon
            points="0,0 400,0 400,400 0,400"
            className={styles.outer}
          />
          {/* Inner diamond (T→R→B→L) */}
          <polygon
            points="200,0 400,200 200,400 0,200"
            className={styles.inner}
          />
          {/* Diagonals from the four corners through the centre */}
          <polyline points="0,0 200,200 400,400" className={styles.diag} />
          <polyline points="400,0 200,200 0,400" className={styles.diag} />
        </svg>

        {HOUSE_ORDER.map((n) => {
          const grahas = byHouse.get(n) ?? [];
          const isCardinal = CARDINAL.has(n);
          return (
            <div
              key={`label-${n}`}
              className={`${styles.labels} ${styles[`p${n}`]}${
                isCardinal ? ` ${styles.cardinal}` : ''
              }`}
            >
              <span className={styles.houseNo}>{rashiNo(n)}</span>
              {grahas.length > 0 && (
                <span className={styles.grahas}>
                  {grahas.map((g, i) => (
                    <span key={`${n}-${g}-${i}`} className={styles.graha}>
                      {shortLabel(g)}
                      {degrees?.[g] !== undefined
                        ? ` ${String(Math.floor(degrees[g])).padStart(2, '0')}`
                        : ''}
                    </span>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
