// API client — binds the CMS to swaha-slok-api (localhost:3000 in dev).
const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('cms_token');
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string | string[] };
      msg = Array.isArray(body.message) ? body.message[0] : (body.message ?? msg);
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, msg);
  }
  return (await res.json()) as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<import('@swaha/contracts').LoginResponse>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ id: string; email: string; role: string }>('/admin/auth/me'),
  listShloks: () =>
    request<import('@swaha/contracts').Shlok[]>('/admin/shloks'),
  listUsers: () =>
    request<import('@swaha/contracts').AdminUser[]>('/admin/users'),
  getUserDetail: (id: string) =>
    request<import('@swaha/contracts').UserDetail>(`/admin/users/${id}`),
  createShlok: (input: import('@swaha/contracts').CreateShlokInput) =>
    request<import('@swaha/contracts').Shlok>('/admin/shloks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateShlok: (id: string, input: Partial<import('@swaha/contracts').CreateShlokInput>) =>
    request<import('@swaha/contracts').Shlok>(`/admin/shloks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  deleteShlok: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/admin/shloks/${id}`, {
      method: 'DELETE',
    }),
  listKundlis: () =>
    request<import('@swaha/contracts').AdminKundli[]>('/admin/kundlis'),
  getKundliDetail: (id: string) =>
    request<import('@swaha/contracts').KundliDetail>(`/admin/kundlis/${id}`),
  listMedia: () =>
    request<
      {
        id: string | null;
        url: string;
        name: string;
        filename: string;
        original_name: string | null;
        mime: string | null;
        kind: 'audio' | 'image' | 'file';
        size: number;
        status: 'pending' | 'approved' | 'rejected';
        device: string | null;
        sha256: string | null;
        uploaded_at: string;
      }[]
    >('/admin/media'),
  setMediaStatus: (id: string, status: 'approved' | 'rejected') =>
    request<{ id: string; status: string }>(`/admin/media/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteMedia: (name: string) =>
    request<{ deleted: boolean }>(`/admin/media/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    }),
  listPayments: () =>
    request<import('@swaha/contracts').AdminPayment[]>('/admin/payments'),
  getPaymentDetail: (id: string) =>
    request<import('@swaha/contracts').AdminPaymentDetail>(`/admin/payments/${id}`),
  getDashboard: () =>
    request<import('@swaha/contracts').DashboardStats>('/admin/dashboard'),
  getAnalytics: () =>
    request<{
      total_events: number;
      events: Record<string, number>;
      devices: Record<string, number>;
      sources: Record<string, number>;
      avg_time_on_page_ms: number;
    }>('/admin/analytics'),
  listReviews: () =>
    request<import('@swaha/contracts').AdminReview[]>('/admin/reviews'),
  updateReviewStatus: (
    id: string,
    status: import('@swaha/contracts').ReviewStatus,
  ) =>
    request<import('@swaha/contracts').AdminReview>(`/admin/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteReview: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/admin/reviews/${id}`, {
      method: 'DELETE',
    }),
  listContactMessages: () =>
    request<import('@swaha/contracts').AdminContactMessage[]>(
      '/admin/contact-messages',
    ),
  updateContactMessageStatus: (
    id: string,
    status: import('@swaha/contracts').ContactMessageStatus,
  ) =>
    request<import('@swaha/contracts').AdminContactMessage>(
      `/admin/contact-messages/${id}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
    ),
  uploadMedia: async (file: File) => {
    const token = localStorage.getItem('cms_token');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_BASE}/admin/media`, {
      method: 'POST',
      headers: token ? { authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    if (!res.ok) {
      let msg = `Upload failed (${res.status})`;
      try {
        const b = (await res.json()) as { message?: string | string[] };
        msg = Array.isArray(b.message) ? b.message[0] : (b.message ?? msg);
      } catch {
        /* ignore */
      }
      throw new ApiError(res.status, msg);
    }
    return (await res.json()) as {
      url: string;
      original_name: string;
      mime: string;
      size: number;
      kind: string;
    };
  },
};

// Turn a relative /media/... URL into an absolute playable URL.
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}
