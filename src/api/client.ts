import CookieManager from '@react-native-cookies/cookies';
import { Platform } from 'react-native';
import { router } from 'expo-router';

const ENV_URL = process.env.EXPO_PUBLIC_API_URL;
const BASE_URL =
  ENV_URL ??
  (Platform.OS === 'android' ? 'http://192.168.0.21:8001/api' : 'http://localhost:8001/api');

const API_HOST = BASE_URL.replace(/\/api$/, '');

let initialized = false;
let isRefreshing = false;

/** Store every Set-Cookie header from a response.
 *  React Native's fetch on Android may expose only the first Set-Cookie via
 *  .get(), so we iterate headers.forEach() and fall back to .get(). */
async function storeCookies(response: Response): Promise<void> {
  const values: string[] = [];
  try {
    response.headers.forEach((value: string, key: string) => {
      if (key.toLowerCase() === 'set-cookie') values.push(value);
    });
  } catch {}
  if (values.length === 0) {
    const single = response.headers.get('set-cookie');
    if (single) values.push(single);
  }
  for (const cookieStr of values) {
    try {
      await CookieManager.setFromResponse(API_HOST, cookieStr);
    } catch {}
  }
}

async function ensureCookieManager() {
  if (initialized) return;
  try {
    await CookieManager.setFromResponse(API_HOST, '');
  } catch {}
  initialized = true;
}

async function tryRefreshToken(): Promise<boolean> {
  if (isRefreshing) return false;
  isRefreshing = true;
  try {
    const cookies = await CookieManager.get(API_HOST).catch(() => ({}) as Record<string, any>);
    const cookieHeader = Object.entries(cookies)
      .map(([k, v]: [string, any]) => `${k}=${v.value}`)
      .join('; ');
    const response = await fetch(`${BASE_URL}/accounts/token/refresh/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        Cookie: cookieHeader,
      },
    });
    if (response.ok) {
      await storeCookies(response);
      return true;
    }
    return false;
  } catch {
    return false;
  } finally {
    isRefreshing = false;
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getBaseUrl(): string {
  return BASE_URL;
}

export function getApiHost(): string {
  return API_HOST;
}

export interface ApiRequestOptions extends RequestInit {
  formData?: FormData;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  await ensureCookieManager();

  const cookies = await CookieManager.get(API_HOST).catch(() => ({}) as Record<string, any>);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]: [string, any]) => `${k}=${v.value}`)
    .join('; ');

  if (__DEV__ && path.includes('login')) {
    console.log(
      '[apiRequest] login cookies:',
      Object.keys(cookies),
      'header_len:',
      cookieHeader.length,
    );
  }
  const { formData, headers, signal, ...rest } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  const mergedSignal = signal ?? controller.signal;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      body: formData ?? rest.body,
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        Cookie: cookieHeader,
        ...(formData ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      credentials: 'include',
      signal: mergedSignal,
    });
  } finally {
    clearTimeout(timeout);
  }

  await storeCookies(response);

  if (response.status === 401 && !path.includes('token/refresh') && !path.includes('login')) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return apiRequest<T>(path, options);
    }
    await CookieManager.clearAll().catch(() => {});
    router.replace('/(auth)/login');
    throw new ApiError(401, 'Sessão expirada. Faça login novamente.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Erro desconhecido' }));
    const message =
      (error && (error.detail || error.message || error.error)) || JSON.stringify(error);
    if (__DEV__) console.log('[apiRequest] error status:', response.status, 'message:', message);
    throw new ApiError(response.status, message, error);
  }

  if (response.status === 204) return null as T;
  const text = await response.text();
  if (!text) return null as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export async function apiStream(path: string, onEvent: (data: any) => void): Promise<void> {
  await ensureCookieManager();

  const cookies = await CookieManager.get(API_HOST).catch(() => ({}) as Record<string, any>);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]: [string, any]) => `${k}=${v.value}`)
    .join('; ');

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'text/event-stream',
      'Cache-Control': 'no-cache',
      Cookie: cookieHeader,
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

  if (!response.body) throw new ApiError(500, 'Stream não suportado');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data:')) {
        const payload = trimmed.slice(5).trim();
        if (!payload) continue;
        try {
          const data = JSON.parse(payload);
          onEvent(data);
          if (data.status === 'done' || data.status === 'error') {
            await reader.cancel();
            return;
          }
        } catch {}
      }
    }
  }
}

export async function uploadMultipart(
  path: string,
  file: { uri: string; name: string; type: string },
  fields: Record<string, string>,
  method: 'POST' | 'PATCH' = 'POST',
): Promise<any> {
  await ensureCookieManager();
  const cookies = await CookieManager.get(API_HOST).catch(() => ({}) as Record<string, any>);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]: [string, any]) => `${k}=${v.value}`)
    .join('; ');

  const formData = new FormData();
  formData.append('file', file as any);
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      Cookie: cookieHeader,
    },
    body: formData,
    credentials: 'include',
  });

  await storeCookies(response);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Erro desconhecido' }));
    throw new ApiError(response.status, error?.detail || JSON.stringify(error), error);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}
