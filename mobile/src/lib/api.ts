import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Adresse de l'API Next.js. Sur téléphone, mettre l'IP locale de l'ordinateur (ex : http://192.168.1.20:3000).
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const KEY = 'session_token';

let token: string | null = null;

export async function loadToken() {
  token = Platform.OS === 'web' ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  return token;
}
export async function saveToken(t: string | null) {
  token = t;
  if (Platform.OS === 'web') t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);
  else if (t) await SecureStore.setItemAsync(KEY, t);
  else await SecureStore.deleteItemAsync(KEY);
}

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T = any>(path: string, opts: { method?: string; body?: object | FormData } = {}): Promise<T> {
  const isForm = opts.body instanceof FormData;
  const res = await fetch(API_URL + path, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(!isForm && opts.body && { 'Content-Type': 'application/json' }),
    },
    body: isForm ? (opts.body as FormData) : opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Erreur ${res.status}`, res.status);
  return data as T;
}

export const img = (src?: string | null) => (src ? (src.startsWith('http') ? src : API_URL + src) : undefined);
