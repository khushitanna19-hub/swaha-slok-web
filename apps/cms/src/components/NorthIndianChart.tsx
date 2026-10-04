import { Box, Typography } from '@mui/material';
import type { KundliHouse } from '@swaha/contracts';

/**
 * North Indian kundli chart — SVG square (~320px) with the classic layout:
 * an outer square split by an inner diamond (edge midpoints) and the two
 * corner diagonals into 12 regions. Houses follow the traditional
 * counter-clockwise order from the top diamond (house 1), matching the
 * customer chart in apps/web/src/components/north-indian-chart.tsx:
 *   1 top-diamond · 2 top-left · 3 left-top · 4 left-diamond ·
 *   5 left-bottom · 6 bottom-left · 7 bottom-diamond · 8 bottom-right ·
 *   9 right-bottom · 10 right-diamond · 11 right-top · 12 top-right.
 * Each bhava prints its RASHI number and carries its own colour wash.
 */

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

/** Board coordinates are in a 400x400 viewBox, scaled down to ~320px. */
const HOUSE_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** Region polygon + label centroid + wash per house (counter-clockwise). */
const REGIONS: Record<
  number,
  { points: string; cx: number; cy: number; color: string }
> = {
  1: { points: '200,0 300,100 200,200 100,100', cx: 200, cy: 100, color: '#ffe0b2' },
  2: { points: '0,0 100,100 200,0', cx: 100, cy: 33, color: '#ffcdd2' },
  3: { points: '0,0 0,200 100,100', cx: 33, cy: 100, color: '#f8bbd0' },
  4: { points: '0,200 100,100 200,200 100,300', cx: 100, cy: 200, color: '#e1bee7' },
  5: { points: '0,400 100,300 0,200', cx: 33, cy: 300, color: '#c5cae9' },
  6: { points: '0,400 200,400 100,300', cx: 100, cy: 367, color: '#bbdefb' },
  7: { points: '200,400 300,300 200,200 100,300', cx: 200, cy: 300, color: '#b2ebf2' },
  8: { points: '400,400 300,300 200,400', cx: 300, cy: 367, color: '#b2dfdb' },
  9: { points: '400,400 400,200 300,300', cx: 367, cy: 300, color: '#c8e6c9' },
  10: { points: '400,200 300,300 200,200 300,100', cx: 300, cy: 200, color: '#dcedc8' },
  11: { points: '400,0 300,100 400,200', cx: 367, cy: 100, color: '#fff9c4' },
  12: { points: '400,0 200,0 300,100', cx: 300, cy: 33, color: '#ffecb3' },
};

const LINE = 16; // vertical spacing between stacked graha labels (viewBox units)

export function NorthIndianChart({
  houses = [],
  lagna,
}: {
  houses?: KundliHouse[];
  lagna?: string | null;
}) {
  const byHouse = new Map<number, string[]>();
  for (const h of houses) {
    if (h && h.house >= 1 && h.house <= 12) {
      byHouse.set(h.house, (h.grahas ?? []).slice());
    }
  }

  if (byHouse.size === 0 && !lagna) return null;

  // A North Indian chart prints the RASHI number in each bhava — the house
  // positions are fixed, the rashi occupying them is not. Mirrors the API's
  // chart SVG; falls back to the house number if the lagna is unknown.
  const lagnaIdx = lagna ? RASHI_NAMES.indexOf(lagna) : -1;
  const rashiNo = (house: number) =>
    lagnaIdx >= 0 ? ((lagnaIdx + house - 1) % 12) + 1 : house;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`North Indian kundli chart${lagna ? `, lagna ${lagna}` : ''}`}
        style={{
          width: '100%',
          maxWidth: 320,
          aspectRatio: '1 / 1',
          display: 'block',
        }}
      >
        {/* Region fills first, grid lines paint on top */}
        {HOUSE_ORDER.map((n) => (
          <polygon
            key={`fill-${n}`}
            points={REGIONS[n].points}
            fill={REGIONS[n].color}
          />
        ))}

        {/* Outer square */}
        <polygon
          points="0,0 400,0 400,400 0,400"
          fill="none"
          stroke="#8a1c0f"
          strokeWidth={3}
        />
        {/* Inner diamond (T→R→B→L) */}
        <polygon
          points="200,0 400,200 200,400 0,200"
          fill="none"
          stroke="#b4552f"
          strokeWidth={1.5}
        />
        {/* Diagonals through the centre */}
        <polyline
          points="0,0 200,200 400,400"
          fill="none"
          stroke="#b4552f"
          strokeWidth={1.5}
        />
        <polyline
          points="400,0 200,200 0,400"
          fill="none"
          stroke="#b4552f"
          strokeWidth={1.5}
        />

        {/* Rashi number + graha labels at each region centroid */}
        {HOUSE_ORDER.map((n) => {
          const grahas = byHouse.get(n) ?? [];
          const { cx, cy } = REGIONS[n];
          const total = 1 + grahas.length;
          const startY = cy - ((total - 1) * LINE) / 2;
          return (
            <g key={`label-${n}`}>
              <text
                x={cx}
                y={startY + 4}
                textAnchor="middle"
                fontSize={16}
                fontWeight={700}
                fill="#8f3f12"
              >
                {rashiNo(n)}
              </text>
              {grahas.map((g, i) => (
                <text
                  key={`${n}-${g}-${i}`}
                  x={cx}
                  y={startY + 4 + (i + 1) * LINE}
                  textAnchor="middle"
                  fontSize={15}
                  fontWeight={600}
                  fill="#2b1a10"
                >
                  {shortLabel(g)}
                </text>
              ))}
            </g>
          );
        })}
      </svg>

      {lagna && (
        <Typography variant="subtitle2" sx={{ mt: 1, color: '#7a5a44' }}>
          Lagna: {lagna}
        </Typography>
      )}
    </Box>
  );
}
