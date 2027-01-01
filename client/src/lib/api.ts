import { cacheGet, cacheSet } from '@/lib/offlineCache';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  const isGet = method === 'GET';
  const isFormData = init.body instanceof FormData;
  const headers: HeadersInit = isFormData
    ? { ...(init.headers || {}) }
    : { 'Content-Type': 'application/json', ...(init.headers || {}) };

  // If browser is explicitly offline, serve cached GET snapshot immediately
  if (isGet && typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = await cacheGet<T>(path);
    if (cached !== null) return cached;
  }

  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      credentials: 'include',
      headers,
    });
  } catch {
    // Network unreachable — fall back to IndexedDB offline cache for GETs
    if (isGet) {
      const cached = await cacheGet<T>(path);
      if (cached !== null) return cached;
    }
    throw new ApiError(
      'You are offline and this item is not saved locally yet.',
      0,
      'OFFLINE'
    );
  }

  if (!res.ok) {
    // Also check offline cache if server returned a gateway/offline error (502/503/504)
    if (isGet && (res.status === 502 || res.status === 503 || res.status === 504)) {
      const cached = await cacheGet<T>(path);
      if (cached !== null) return cached;
    }
    let payload: { error?: { message?: string; code?: string; details?: unknown } } | null = null;
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
    throw new ApiError(
      payload?.error?.message || `Request failed (${res.status})`,
      res.status,
      payload?.error?.code || 'API_ERROR',
      payload?.error?.details
    );
  }

  if (res.status === 204) return undefined as T;
  const data = (await res.json()) as T;

  // Persist GET snapshots for seamless offline use (skip ephemeral auth checks? No, AuthContext manages user cache)
  if (isGet && !path.startsWith('/auth/')) {
    void cacheSet(path, data);
  }

  return data;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
