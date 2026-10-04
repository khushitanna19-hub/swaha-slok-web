// The 27 nakshatra beej mantras.
//
// Rendered audio lives on the API at /media/beej-mantra-<slug>.mp3 (produced by
// swaha-slok-api/scripts/generate-beej-mantras.py). Static Vedic reference data,
// so it lives in the client bundle rather than behind an API round-trip — same
// rationale as NAKSHATRAS in the API's src/kundli/vedic.ts.
//
// A user's beej mantra is the one for their Moon nakshatra as computed in the
// kundli (`chart.moon_nakshatra`), so `beejMantraForNakshatra` is what the
// suggestion cards use to show the beej mantra in place of the deity.

export interface BeejMantra {
  /** 1..27, the traditional nakshatra order. */
  index: number;
  slug: string;
  nakshatra_en: string;
  nakshatra_hi: string;
  /** The mantra itself, in Devanagari. */
  beej_mantra: string;
}

export const BEEJ_MANTRAS: BeejMantra[] = [
  { index: 1, slug: 'ashwini', nakshatra_en: 'Ashwini', nakshatra_hi: 'अश्विनी', beej_mantra: 'ॐ अं अश्विभ्यां नमः' },
  { index: 2, slug: 'bharani', nakshatra_en: 'Bharani', nakshatra_hi: 'भरणी', beej_mantra: 'ॐ यं यमाय नमः' },
  { index: 3, slug: 'krittika', nakshatra_en: 'Krittika', nakshatra_hi: 'कृत्तिका', beej_mantra: 'ॐ अं अग्नये नमः' },
  { index: 4, slug: 'rohini', nakshatra_en: 'Rohini', nakshatra_hi: 'रोहिणी', beej_mantra: 'ॐ प्रं प्रजापतये नमः' },
  { index: 5, slug: 'mrigashira', nakshatra_en: 'Mrigashira', nakshatra_hi: 'मृगशिरा', beej_mantra: 'ॐ सोमाय नमः' },
  { index: 6, slug: 'ardra', nakshatra_en: 'Ardra', nakshatra_hi: 'आर्द्रा', beej_mantra: 'ॐ रं रुद्राय नमः' },
  { index: 7, slug: 'punarvasu', nakshatra_en: 'Punarvasu', nakshatra_hi: 'पुनर्वसु', beej_mantra: 'ॐ अदितये नमः' },
  { index: 8, slug: 'pushya', nakshatra_en: 'Pushya', nakshatra_hi: 'पुष्य', beej_mantra: 'ॐ बृं बृहस्पतये नमः' },
  { index: 9, slug: 'ashlesha', nakshatra_en: 'Ashlesha', nakshatra_hi: 'आश्लेषा', beej_mantra: 'ॐ सर्पेभ्यो नमः' },
  { index: 10, slug: 'magha', nakshatra_en: 'Magha', nakshatra_hi: 'मघा', beej_mantra: 'ॐ पितृभ्यो नमः' },
  { index: 11, slug: 'purva-phalguni', nakshatra_en: 'Purva Phalguni', nakshatra_hi: 'पूर्वाफाल्गुनी', beej_mantra: 'ॐ भगाय नमः' },
  { index: 12, slug: 'uttara-phalguni', nakshatra_en: 'Uttara Phalguni', nakshatra_hi: 'उत्तराफाल्गुनी', beej_mantra: 'ॐ अर्यमणे नमः' },
  { index: 13, slug: 'hasta', nakshatra_en: 'Hasta', nakshatra_hi: 'हस्त', beej_mantra: 'ॐ सवित्रे नमः' },
  { index: 14, slug: 'chitra', nakshatra_en: 'Chitra', nakshatra_hi: 'चित्रा', beej_mantra: 'ॐ त्वष्ट्रे नमः' },
  { index: 15, slug: 'swati', nakshatra_en: 'Swati', nakshatra_hi: 'स्वाती', beej_mantra: 'ॐ वायवे नमः' },
  { index: 16, slug: 'vishakha', nakshatra_en: 'Vishakha', nakshatra_hi: 'विशाखा', beej_mantra: 'ॐ इन्द्राग्निभ्यां नमः' },
  { index: 17, slug: 'anuradha', nakshatra_en: 'Anuradha', nakshatra_hi: 'अनुराधा', beej_mantra: 'ॐ मित्राय नमः' },
  { index: 18, slug: 'jyeshtha', nakshatra_en: 'Jyeshtha', nakshatra_hi: 'ज्येष्ठा', beej_mantra: 'ॐ इन्द्राय नमः' },
  { index: 19, slug: 'mula', nakshatra_en: 'Mula', nakshatra_hi: 'मूल', beej_mantra: 'ॐ निरृत्यै नमः' },
  { index: 20, slug: 'purva-ashadha', nakshatra_en: 'Purva Ashadha', nakshatra_hi: 'पूर्वाषाढ़ा', beej_mantra: 'ॐ अद्भ्यो नमः' },
  { index: 21, slug: 'uttara-ashadha', nakshatra_en: 'Uttara Ashadha', nakshatra_hi: 'उत्तराषाढ़ा', beej_mantra: 'ॐ विश्वेभ्यो देवेभ्यो नमः' },
  { index: 22, slug: 'shravana', nakshatra_en: 'Shravana', nakshatra_hi: 'श्रवण', beej_mantra: 'ॐ विष्णवे नमः' },
  { index: 23, slug: 'dhanishta', nakshatra_en: 'Dhanishta', nakshatra_hi: 'धनिष्ठा', beej_mantra: 'ॐ वसुभ्यो नमः' },
  { index: 24, slug: 'shatabhisha', nakshatra_en: 'Shatabhisha', nakshatra_hi: 'शतभिषा', beej_mantra: 'ॐ वरुणाय नमः' },
  { index: 25, slug: 'purva-bhadrapada', nakshatra_en: 'Purva Bhadrapada', nakshatra_hi: 'पूर्वाभाद्रपद', beej_mantra: 'ॐ अजैकपादाय नमः' },
  { index: 26, slug: 'uttara-bhadrapada', nakshatra_en: 'Uttara Bhadrapada', nakshatra_hi: 'उत्तराभाद्रपद', beej_mantra: 'ॐ अहिर्बुध्न्याय नमः' },
  { index: 27, slug: 'revati', nakshatra_en: 'Revati', nakshatra_hi: 'रेवती', beej_mantra: 'ॐ पूष्णे नमः' },
];

const BY_NAKSHATRA = new Map(BEEJ_MANTRAS.map((m) => [m.nakshatra_en.toLowerCase(), m]));
const BY_SLUG = new Map(BEEJ_MANTRAS.map((m) => [m.slug, m]));

/**
 * Look up a beej mantra by its slug (the key the API's audio tracks use), so a
 * card can show the mantra that its own playing track actually chants.
 */
export function beejMantraForSlug(slug: string | null | undefined): BeejMantra | null {
  if (!slug) return null;
  return BY_SLUG.get(slug) ?? null;
}

/**
 * The nakshatra slug a shlok belongs to, read from its tags — a nakshatra
 * mantra carries its slug as a tag (e.g. "dhanishta"). Null when none of the
 * tags is a known nakshatra, so a non-personal shlok never claims a recording.
 */
export function beejSlugForTags(tags: string[] | null | undefined): string | null {
  for (const tag of tags ?? []) {
    const slug = tag.trim().toLowerCase();
    if (BY_SLUG.has(slug)) return slug;
  }
  return null;
}

/**
 * Look up the beej mantra for a nakshatra exactly as the API reports it
 * (src/kundli/vedic.ts `NAKSHATRAS` — e.g. "Rohini", "Purva Phalguni").
 * Returns null for an unknown or absent nakshatra.
 */
export function beejMantraForNakshatra(
  nakshatra: string | null | undefined,
): BeejMantra | null {
  if (!nakshatra) return null;
  return BY_NAKSHATRA.get(nakshatra.trim().toLowerCase()) ?? null;
}
