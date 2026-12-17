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

const TIMEOUT_MS = 15000;

/** Appel JSON vers l'API REST du module Odoo iusjc_incident (/api/v1/...). */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    // status 0 = serveur injoignable (hors connexion, délai dépassé, URL incorrecte)
    throw new ApiError(0, 'Serveur injoignable. Vérifiez votre connexion internet et réessayez.');
  } finally {
    clearTimeout(timer);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? `Erreur HTTP ${res.status}`);
  }
  return body as T;
}
