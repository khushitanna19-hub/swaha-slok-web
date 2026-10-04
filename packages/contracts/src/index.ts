// Shared API contract — mirrors the backend (swaha-slok-api) endpoints & shapes.
// Kept dependency-free so both apps (web + cms) and the API can align on it.

export interface LoginResponse {
  access_token: string;
  expires_in: string;
  must_change_password: boolean;
  admin: { id: string; email: string; role: AdminRole };
}

export type AdminRole = 'admin' | 'support';

export interface AdminUser {
  id: string;
  name: string | null;
  dob: string;
  tob: string;
  place: string;
  lat: string | null;
  lng: string | null;
  timezone: string | null;
  created_at?: string;
}

export interface UserDetail {
  user: AdminUser & { phone: string | null };
  kundli: {
    kundli_id: string;
    created_at: string;
    chart: KundliDetailChart;
    shloks: KundliDetailShlok[];
  } | null;
}

export interface Shlok {
  id: string;
  title_en: string;
  title_hi: string;
  sanskrit: string;
  transliteration: string;
  meaning_en: string;
  meaning_hi: string;
  audio_url: string | null;
  deity: string;
  graha: string | null;
  purpose: string[];
  tags: string[];
  created_at?: string;
}

export interface SessionResponse {
  short_code: string;
  session_id: string;
}

export interface CountResponse {
  short_code: string;
  count: number;
}

export interface CreateShlokInput {
  title_en: string;
  title_hi: string;
  sanskrit: string;
  transliteration: string;
  meaning_en: string;
  meaning_hi: string;
  audio_url?: string | null;
  deity: string;
  graha?: string | null;
  purpose?: string[];
  tags?: string[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AdminKundli {
  kundli_id: string;
  user_id: string;
  name: string | null;
  dob: string | null;
  tob: string | null;
  place: string | null;
  lagna: string | null;
  moon_nakshatra: string | null;
  doshas: string[];
  created_at?: string;
}

export interface KundliHouse {
  house: number; // 1..12
  grahas: string[];
}

export interface KundliDasha {
  graha: string;
  start: number;
  end: number;
  years: number;
}

export interface KundliDetailShlok {
  id: string;
  title_en: string;
  title_hi: string;
  sanskrit: string;
  transliteration: string;
  meaning_en: string;
  meaning_hi: string;
  audio_url: string | null;
  deity: string;
  tags: string[];
  reason_en: string;
  reason_hi: string;
}

export interface KundliDetailUser {
  id: string;
  name: string | null;
  phone: string | null;
  dob: string | null;
  tob: string | null;
  place: string | null;
}

export interface KundliDetailChart {
  lagna: string | null;
  moon_nakshatra: string | null;
  doshas: string[];
  houses: KundliHouse[]; // 12 houses
  dashas: KundliDasha[]; // mahadashas
  note: string | null;
}

export interface KundliDetail {
  kundli_id: string;
  user: KundliDetailUser;
  chart: KundliDetailChart;
  shloks: KundliDetailShlok[];
  created_at: string;
}

export interface GenerateKundliInput {
  name?: string | null;
  dob: string;
  tob: string;
  place: string;
  lat?: number | null;
  lng?: number | null;
  timezone?: string | null;
}

export interface ChartGraha {
  graha: string;
  rashi: string;
  rashi_idx?: number;
  house?: number;
  /** Degrees elapsed within the rashi (0..30). */
  degree?: number;
  retrograde?: boolean;
  nakshatra?: string;
  pada?: number;
}

export interface ChartHouse {
  house: number; // 1..12
  grahas: string[];
  rashi?: string;
}

export interface ChartNavamsa {
  lagna: string;
  lagna_rashi_idx?: number;
  houses: ChartHouse[];
}

export interface GenerateKundliResponse {
  kundli_id: string;
  user_id: string;
  /** The 6-character code the WhatsApp flow matches on. */
  code: string | null;
  chart: {
    lagna: string;
    lagna_rashi_idx?: number;
    moon_nakshatra: string;
    moon_rashi: string;
    moon_rashi_hi?: string;
    sun_rashi: string;
    sun_rashi_hi?: string;
    grahas: ChartGraha[];
    /** Uranus/Neptune/Pluto — outside the Vedic 9; shown on the chart. */
    outer_planets?: ChartGraha[];
    houses?: ChartHouse[];
    navamsa?: ChartNavamsa;
    /** Chandra kundli (Moon chart) — the same chart counted from the Moon's rashi. */
    chandra?: ChartNavamsa;
    dashas?: KundliDasha[];
    doshas: string[];
    ayanamsa_deg?: number;
  };
}

/**
 * A stored kundli (`GET /kundli/:id`) — `GenerateKundliResponse` plus the birth
 * details, so a shared link can reopen the exact chart that was generated
 * instead of creating a new one.
 */
export interface GetKundliResponse extends GenerateKundliResponse {
  name: string | null;
  dob: string | null;
  tob: string | null;
  place: string | null;
}

// ── Payments ───────────────────────────────────────────

export interface PaymentOrderResponse {
  order_id: string;
  amount_in_paise: number;
  currency: string;
  key_id: string;
  kundli_id: string;
  shlok_id: string;
}

export interface VerifyPaymentInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export type PaymentStatus = 'created' | 'paid' | 'failed' | 'refunded';

export interface UnlockShlokPayload {
  id: string;
  title_en: string;
  title_hi: string;
  sanskrit: string;
  transliteration: string;
  audio_url: string | null;
  deity: string;
}

export interface UnlockStatus {
  unlocked: boolean;
  wallpaper: {
    title_en?: string | null;
    title_hi?: string | null;
    deity?: string | null;
  } | null;
  shlok: UnlockShlokPayload | null;
}

export interface AdminPayment {
  id: string;
  amount: string;
  currency: string;
  gateway: string;
  gateway_order_id: string;
  status: PaymentStatus;
  user_id: string | null;
  created_at: string;
  user?: { id: string; name: string | null; email?: string | null } | null;
}

export interface PaymentLogEntry {
  id: string;
  payment_id: string;
  event: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export type AdminPaymentDetail = AdminPayment & { logs: PaymentLogEntry[] };

// ── Dashboard ──────────────────────────────────────────

export interface DashboardRecentPayment {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gateway_order_id: string;
  user: { name: string | null; email?: string } | null;
  created_at: string;
}

export interface DashboardTopShlok {
  title_en: string;
  sessions: number;
}

export interface DashboardRecentSession {
  id: string;
  short_code: string;
  status: string;
  shlok_title: string | null;
  count: number;
  started_at: string;
}

export interface DashboardStats {
  users: number;
  kundlis: number;
  shloks: number;
  sessions: number;
  active_sessions: number;
  total_recitations: number;
  payments: number;
  paid_payments: number;
  revenue_inr: number;
  recent_payments: DashboardRecentPayment[];
  top_shloks: DashboardTopShlok[];
  recent_sessions: DashboardRecentSession[];
}

// ── Reviews ────────────────────────────────────────────

export type ReviewStatus = 'pending' | 'approved' | 'hidden';

/** A review as shown to visitors (approved only, no moderation metadata). */
export interface PublicReview {
  id: string;
  name: string;
  city: string | null;
  rating: number;
  comment: string;
  created_at: string;
}

export interface ReviewsResponse {
  reviews: PublicReview[];
  average_rating: number;
  count: number;
}

export interface CreateReviewInput {
  name: string;
  city?: string;
  rating: number;
  comment: string;
}

export interface AdminReview extends PublicReview {
  status: ReviewStatus;
  moderated_at: string | null;
}

// ── Contact messages ───────────────────────────────────

export type ContactMessageStatus = 'new' | 'read';

export interface CreateContactInput {
  name: string;
  phone?: string;
  email?: string;
  message: string;
}

export interface AdminContactMessage {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
}

// ── Customer accounts ──────────────────────────────────

export interface CustomerRegisterInput {
  email: string;
  password: string;
  name?: string;
  phone?: string;
}

export interface CustomerLoginInput {
  email: string;
  password: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  name: string | null;
}

export interface CustomerAuthResponse {
  access_token: string;
  expires_in: string;
  customer: CustomerProfile;
}

export interface CustomerAccount extends CustomerProfile {
  phone: string | null;
  created_at: string;
}

export interface CustomerKundli {
  kundli_id: string;
  name: string | null;
  dob: string | null;
  tob: string | null;
  place: string | null;
  lagna: string | null;
  moon_nakshatra: string | null;
  created_at: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ForgotPasswordResponse {
  sent: true;
  /** Present only when the API is configured to expose the dev reset link. */
  reset_url?: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}
