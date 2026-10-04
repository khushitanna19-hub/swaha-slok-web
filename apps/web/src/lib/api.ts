// B2C web API client — talks to swaha-slok-api (localhost:3000 in dev).

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

/** Absolute URL for a media path returned by the API (`/media/...`). */
export function mediaUrl(path: string): string {
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}

/** Bearer header for a signed-in customer, or an empty object when signed out. */
function customerAuthHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem('swaha_customer_token');
  return token ? { authorization: `Bearer ${token}` } : {};
}

/** Fire-and-forget analytics event (device + source derived server-side). */
export function track(event: string, meta?: { duration_ms?: number }): void {
  if (typeof window === 'undefined') return;
  try {
    void fetch(`${API_BASE}/analytics/track`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        event,
        page: window.location.pathname,
        referrer: document.referrer || null,
        ...(meta ?? {}),
      }),
    });
  } catch {
    /* best-effort */
  }
}

/** Time-on-page flush on unload (sendBeacon survives the page close). */
export function trackPageHide(duration_ms: number): void {
  if (typeof navigator === 'undefined' || !navigator.sendBeacon) return;
  try {
    navigator.sendBeacon(
      `${API_BASE}/analytics/track`,
      new Blob(
        [
          JSON.stringify({
            event: 'page_view',
            page: window.location.pathname,
            referrer: document.referrer || null,
            duration_ms,
          }),
        ],
        { type: 'application/json' },
      ),
    );
  } catch {
    /* best-effort */
  }
}

// Houses are being added to the chart response by the API. The contracts
// package doesn't define them yet, so we model the shape locally and tolerate
// an API that hasn't shipped it yet (`house: 1..12`, `grahas: string[]`).
export interface ChartHouse {
  house: number; // 1..12
  grahas: string[];
}

export interface RecommendationShlok {
  id: string;
  title_en: string;
  title_hi: string;
  sanskrit: string;
  transliteration: string;
  meaning_en: string;
  meaning_hi: string;
  /**
   * The shlok's own recording (absolute URL), or null. When present the
   * customer player uses it; otherwise it falls back to the user's beej track.
   */
  audio_url: string | null;
  deity: string;
  tags: string[];
  reason_en: string;
  reason_hi: string;
}

export interface RecommendationsResponse {
  shloks: RecommendationShlok[];
  kundli_id: string;
}

async function parseErrorMessage(res: Response): Promise<string> {
  const json = (await res.json().catch(() => ({}))) as {
    message?: string | string[];
  };
  return Array.isArray(json.message)
    ? json.message[0]
    : (json.message ?? `Request failed (${res.status})`);
}

export async function generateKundli(input: {
  name?: string;
  phone?: string;
  dob: string;
  tob: string;
  place: string;
}) {
  const res = await fetch(`${API_BASE}/kundli`, {
    method: 'POST',
    // A signed-in customer's kundli is linked to their account.
    headers: { 'content-type': 'application/json', ...customerAuthHeader() },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  track('kundli_created');
  return (await res.json()) as unknown as import('@swaha/contracts').GenerateKundliResponse;
}

/**
 * Reopen a stored kundli instead of generating a new one. Used by the payment
 * link WhatsApp sends (`/kundli?kundli=<id>`): regenerating would create a new
 * user + kundli, so the chart the customer paid for could never be matched.
 */
export async function getKundli(
  kundliId: string,
): Promise<import('@swaha/contracts').GetKundliResponse> {
  const res = await fetch(`${API_BASE}/kundli/${kundliId}`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as unknown as import('@swaha/contracts').GetKundliResponse;
}

export async function getRecommendations(
  kundliId: string,
): Promise<RecommendationsResponse> {
  const res = await fetch(`${API_BASE}/recommendations/${kundliId}`, {
    method: 'GET',
    headers: { accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as RecommendationsResponse;
}

export interface SessionResponse {
  short_code: string;
  session_id: string;
}

export interface CountResponse {
  short_code: string;
  count: number;
}

export interface BeejAudioTrack {
  /** Nakshatra slug, matching `BEEJ_MANTRAS` in lib/beej-mantras.ts. */
  slug: string;
  /** API-relative media path, e.g. `/media/beej-mantra-rohini-108jaap.mp3`. */
  url: string;
}

/**
 * The beej mantra tracks that are finished and published, keyed by nakshatra
 * slug. Only some nakshatras have one so far, and the customer page must keep
 * working regardless — so a failure here yields [] rather than throwing.
 */
export async function getBeejAudioTracks(): Promise<BeejAudioTrack[]> {
  try {
    const res = await fetch(`${API_BASE}/beej-mantras/audio`, {
      headers: { accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { tracks?: BeejAudioTrack[] };
    return data.tracks ?? [];
  } catch {
    return [];
  }
}

/** Start a chant session for a shlok, returning the shareable SWL-XXXXX code. */
export async function createSession(
  shlokId: string,
): Promise<SessionResponse> {
  const res = await fetch(`${API_BASE}/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ shlok_id: shlokId }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as SessionResponse;
}

/**
 * Push the current japa count for a session. Throws if the server rejects it.
 * Returns the authoritative count per the server.
 */
export async function updateCount(
  code: string,
  count: number,
): Promise<CountResponse> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(code)}/count`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ count }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as CountResponse;
}

/** Fetch the current synced count for a session. */
export async function getCount(code: string): Promise<CountResponse> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(code)}/count`, {
    method: 'GET',
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as CountResponse;
}

/** Flush the final count when the page closes (sendBeacon — survives unload). */
export function beaconCount(code: string, count: number): void {
  if (navigator.sendBeacon) {
    navigator.sendBeacon(
      `${API_BASE}/sessions/${encodeURIComponent(code)}/count`,
      new Blob([JSON.stringify({ count })], { type: 'application/json' }),
    );
  }
}

// ── Payments (customized wallpaper & shlok unlock) ────

export interface PaymentOrderResponse {
  order_id: string;
  amount_in_paise: number;
  currency: string;
  key_id: string;
  kundli_id: string;
  shlok_id: string;
}

export interface UnlockStatus {
  unlocked: boolean;
  wallpaper: { title_en?: string | null; title_hi?: string | null; deity?: string | null } | null;
  shlok: {
    id: string;
    title_en: string;
    title_hi: string;
    sanskrit: string;
    transliteration: string;
    deity: string;
  } | null;
}

/**
 * Create a Razorpay order for the customized wallpaper + shlok product.
 * `user_id` links the payment to the customer so the WhatsApp "PAID" reply can
 * find it — without it every web payment is stored with a null user.
 */
export async function createPaymentOrder(input: {
  kundli_id: string;
  shlok_id: string;
  user_id?: string;
}): Promise<PaymentOrderResponse> {
  const res = await fetch(`${API_BASE}/payments/order`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as PaymentOrderResponse;
}

/** Verify the Razorpay checkout signature; resolves when payment is confirmed. */
export async function verifyPayment(input: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ verified: boolean; status: string }> {
  const res = await fetch(`${API_BASE}/payments/verify`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  track('payment_completed');
  return (await res.json()) as { verified: boolean; status: string };
}

/** Fetch whether a kundli's premium wallpaper + shlok is unlocked. */
export async function getUnlockStatus(kundliId: string): Promise<UnlockStatus> {
  const res = await fetch(`${API_BASE}/payments/unlock/${kundliId}`, {
    method: 'GET',
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as UnlockStatus;
}

/**
 * TEST ONLY: mark a kundli paid without a gateway. Replaces the Razorpay flow
 * when NEXT_PUBLIC_FAKE_PAYMENT=true so the post-payment unlock can be tested.
 */
export async function completeTestPayment(input: {
  kundli_id: string;
  shlok_id: string;
  user_id?: string;
}): Promise<{ verified: boolean; unlocked: boolean }> {
  const res = await fetch(`${API_BASE}/payments/test-complete`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  track('payment_completed');
  return (await res.json()) as { verified: boolean; unlocked: boolean };
}

// ── Reviews ────────────────────────────────────────────

/** Approved reviews plus their average and count. */
export async function getReviews(): Promise<
  import('@swaha/contracts').ReviewsResponse
> {
  const res = await fetch(`${API_BASE}/reviews`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').ReviewsResponse;
}

/** Submit a review. It is stored as pending until an admin approves it. */
export async function createReview(
  input: import('@swaha/contracts').CreateReviewInput,
): Promise<{ id: string; status: string }> {
  const res = await fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as { id: string; status: string };
}

// ── Contact ────────────────────────────────────────────

/** Send a contact message to the team (stored in the CMS inbox). */
export async function createContact(
  input: import('@swaha/contracts').CreateContactInput,
): Promise<{ id: string }> {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as { id: string };
}

// ── Customer accounts ──────────────────────────────────

export async function customerRegister(
  input: import('@swaha/contracts').CustomerRegisterInput,
): Promise<import('@swaha/contracts').CustomerAuthResponse> {
  const res = await fetch(`${API_BASE}/auth/customer/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').CustomerAuthResponse;
}

export async function customerLogin(
  input: import('@swaha/contracts').CustomerLoginInput,
): Promise<import('@swaha/contracts').CustomerAuthResponse> {
  const res = await fetch(`${API_BASE}/auth/customer/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  track('login');
  return (await res.json()) as import('@swaha/contracts').CustomerAuthResponse;
}

export async function customerForgotPassword(
  email: string,
): Promise<import('@swaha/contracts').ForgotPasswordResponse> {
  const res = await fetch(`${API_BASE}/auth/customer/forgot-password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').ForgotPasswordResponse;
}

export async function customerResetPassword(input: {
  token: string;
  password: string;
}): Promise<{ reset: boolean }> {
  const res = await fetch(`${API_BASE}/auth/customer/reset-password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as { reset: boolean };
}

/** The signed-in customer's profile. Throws when the token is invalid. */
export async function getAccount(): Promise<
  import('@swaha/contracts').CustomerAccount
> {
  const res = await fetch(`${API_BASE}/account/me`, {
    headers: { accept: 'application/json', ...customerAuthHeader() },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').CustomerAccount;
}

/** Kundlis saved to the signed-in customer's account. */
export async function getAccountKundlis(): Promise<
  import('@swaha/contracts').CustomerKundli[]
> {
  const res = await fetch(`${API_BASE}/account/kundlis`, {
    headers: { accept: 'application/json', ...customerAuthHeader() },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').CustomerKundli[];
}

export interface AccountStats {
  kundli_count: number;
  kundlis: import('@swaha/contracts').CustomerKundli[];
  audio_plays_total: number;
  plays_by_audio: { audio_url: string; plays: number }[];
}

/** Profile stats: kundli count, which kundli has which audio, play counts. */
export async function getAccountStats(): Promise<AccountStats> {
  const res = await fetch(`${API_BASE}/account/stats`, {
    headers: { accept: 'application/json', ...customerAuthHeader() },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as AccountStats;
}

/** Record an audio play (signed-in customers only). Fire-and-forget. */
export async function recordPlay(input: {
  audio_url: string;
  shlok_id?: string;
  kundli_id?: string;
}): Promise<void> {
  const auth = customerAuthHeader();
  if (!auth.authorization) return;
  try {
    await fetch(`${API_BASE}/account/play`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...auth },
      body: JSON.stringify(input),
    });
    track('audio_played');
  } catch {
    /* best-effort */
  }
}

/** Admin login (used by the site's admin panel), then handed to the CMS. */
export async function adminLogin(
  email: string,
  password: string,
): Promise<import('@swaha/contracts').LoginResponse> {
  const res = await fetch(`${API_BASE}/admin/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as import('@swaha/contracts').LoginResponse;
}

// ── Background jaap (server-side counting) ─────────────

export interface JaapStatus {
  started: boolean;
  status?: 'running' | 'completed' | 'stopped';
  target?: number;
  count?: number;
  per_jaap_ms?: number;
  /** 0..1 through the current recording (server-driven, for the mala). */
  progress?: number;
}

/** Start (or resume) the server-side jaap for a kundli. */
export async function startJaap(
  kundliId: string,
  input: { audio_url?: string; shlok_id?: string; per_jaap_ms?: number } = {},
): Promise<JaapStatus> {
  const res = await fetch(`${API_BASE}/jaap/${kundliId}/start`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as JaapStatus;
}

export async function getJaapStatus(kundliId: string): Promise<JaapStatus> {
  const res = await fetch(`${API_BASE}/jaap/${kundliId}`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as JaapStatus;
}

export async function stopJaap(kundliId: string): Promise<{ stopped: boolean }> {
  const res = await fetch(`${API_BASE}/jaap/${kundliId}/stop`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as { stopped: boolean };
}

// ── Wallpaper ──────────────────────────────────────────

export interface WallpaperResponse {
  url: string | null;
  nakshatra: string;
  generated: boolean;
  error?: string;
}

/** The nakshatra wallpaper (generated on first request, then cached). */
export async function getWallpaper(slug: string): Promise<WallpaperResponse> {
  const res = await fetch(`${API_BASE}/wallpaper/${encodeURIComponent(slug)}`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return (await res.json()) as WallpaperResponse;
}
