const TOKEN_KEY = 'affiliateswarm.auth.token';

export const API = (p: string) => `/api${p}`;

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * fetch wrapper for API calls that attaches the admin auth token as a
 * `Authorization: Bearer <token>` header. Required because the Replit preview
 * runs the web app inside a cross-origin iframe where session cookies are not
 * persisted; the token in localStorage is the source of truth for auth.
 */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, credentials: 'include', headers });
}
