import Constants from 'expo-constants';

const API_URL: string = (Constants.expoConfig?.extra?.apiUrl as string) ?? 'http://10.0.2.2:8069';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Appel JSON vers l'API REST du module Odoo iusjc_incident (/api/v1/...). */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? `Erreur HTTP ${res.status}`);
  }
  return body as T;
}
