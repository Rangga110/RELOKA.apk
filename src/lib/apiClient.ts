import { auth } from './firebase';
import { CLIENT_ENV } from './env';

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
  }

  const token = await user.getIdToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const targetUrl =
    url.startsWith('http://') || url.startsWith('https://')
      ? url
      : `${CLIENT_ENV.apiBaseUrl}${url}`;

  const response = await fetch(targetUrl, {
    ...options,
    headers,
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      payload?.error || `Permintaan gagal (${response.status}). Silakan coba lagi.`
    );
  }

  return payload as T;
}
