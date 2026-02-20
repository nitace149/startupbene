import type {
  AuthData,
  User,
  Deal,
  Claim,
  DealQueryParams,
  ApiSuccess
} from './types';

const BASE = '/api';

// ─── Core fetch wrapper ─────────────────────────────────
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.message || `HTTP ${res.status}`);
  }

  return json as T;
}

// ─── Auth endpoints ─────────────────────────────────────
export const authApi = {
  register: (name: string, email: string, password: string) =>
    request<ApiSuccess<AuthData>>('POST', '/auth/register', { name, email, password }),

  login: (email: string, password: string) =>
    request<ApiSuccess<AuthData>>('POST', '/auth/login', { email, password }),

  getMe: (token: string) =>
    request<ApiSuccess<{ user: User }>>('GET', '/auth/me', undefined, token),

  verify: (token: string) =>
    request<ApiSuccess<{ user: User }>>('POST', '/auth/verify', {}, token)
};

// ─── Deal endpoints ─────────────────────────────────────
export const dealApi = {
  list: (params: DealQueryParams = {}) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.access) qs.set('access', params.access);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.sort) qs.set('sort', params.sort);
    const query = qs.toString();
    return request<ApiSuccess<Deal[]> & { pagination: ApiSuccess<Deal[]>['pagination'] }>(
      'GET',
      `/deals${query ? `?${query}` : ''}`
    );
  },

  getById: (dealId: string) =>
    request<ApiSuccess<Deal>>('GET', `/deals/${dealId}`)
};

// ─── Claim endpoints ────────────────────────────────────
export const claimApi = {
  create: (dealId: string, token: string) =>
    request<ApiSuccess<Claim>>('POST', '/claims', { dealId }, token),

  getMy: (token: string) =>
    request<ApiSuccess<Claim[]>>('GET', '/claims/me', undefined, token)
};
