import { apiRequest, getBaseUrl, ApiError } from './client';
import CookieManager from '@react-native-cookies/cookies';
import { useAuthStore } from '@/store/authStore';
import { MeResponse } from '@/types/auth';
import { logoutRevenueCat } from '@/services/subscription';

export async function login(email: string, password: string) {
  // Use plain fetch without credentials:include to avoid OkHttp body-drop bug on Android
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/accounts/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ email, password }),
  });
  if (__DEV__) console.log('[login] response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    if (__DEV__) console.log('[login] error body:', errorText.substring(0, 300));
    let error;
    try {
      error = JSON.parse(errorText);
    } catch {
      error = { detail: errorText };
    }
    const message = error?.detail || error?.message || error?.error || JSON.stringify(error);
    throw new ApiError(response.status, message, error);
  }
  const me: MeResponse = await response.json();
  // Store Set-Cookie headers in CookieManager so apiRequest can send them later
  const apiHost = baseUrl.endsWith('/api') ? baseUrl.slice(0, -4) : baseUrl;
  try {
    response.headers.forEach((value: string, key: string) => {
      if (key.toLowerCase() === 'set-cookie')
        CookieManager.setFromResponse(apiHost, value).catch(() => {});
    });
  } catch {
    const single = response.headers.get('set-cookie');
    if (single) CookieManager.setFromResponse(apiHost, single).catch(() => {});
  }
  const user = { id: me.id, email: me.email, username: me.email };
  useAuthStore.getState().setAuth(user, me.profile, me.roles, me);
  return me;
}

export async function register(payload: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  cpf?: string;
  phone?: string;
  birth_date?: string;
  state?: string;
  city?: string;
  education_level?: string;
  raca_cor?: string;
  is_mesario?: boolean;
  is_jurado?: boolean;
  is_military?: boolean;
  pcd?: boolean;
  signup_plan?: string;
}) {
  await apiRequest('/accounts/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return login(payload.email, payload.password);
}

export async function forgotPassword(email: string) {
  return apiRequest('/accounts/forgot-password/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, password: string, password_confirm: string) {
  return apiRequest('/accounts/reset-password/', {
    method: 'POST',
    body: JSON.stringify({ token, password, password_confirm }),
  });
}

export async function changePassword(
  old_password: string,
  new_password: string,
  confirm_password: string,
) {
  return apiRequest('/accounts/change-password/', {
    method: 'POST',
    body: JSON.stringify({ old_password, new_password, confirm_password }),
  });
}

export async function logout() {
  try {
    await apiRequest('/accounts/logout/', { method: 'POST' });
  } finally {
    try {
      await CookieManager.clearAll();
    } catch {}
    await useAuthStore.getState().clearAuth();
    // Desassocia o usuário do RevenueCat: a próxima conta a entrar neste aparelho
    // não pode herdar as compras desta.
    await logoutRevenueCat();
  }
}

/**
 * Encerra a sessão em todos os dispositivos: o backend invalida todos os refresh
 * tokens do usuário. Nos outros aparelhos a saída acontece quando o access token
 * expira (até 1 hora). Se o servidor ainda não tiver a rota, faz o logout comum.
 */
export async function logoutAllSessions() {
  try {
    await apiRequest('/accounts/logout-all/', { method: 'POST' });
  } catch {
    // Servidor sem a rota (versão antiga) ou falha de rede: segue com o logout local.
  }
  await logout();
}

export async function googleLogin(accessToken: string) {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/accounts/auth/google/credential/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ access_token: accessToken }),
  });
  if (!response.ok) {
    const errorText = await response.text();
    let error;
    try {
      error = JSON.parse(errorText);
    } catch {
      error = { detail: errorText };
    }
    const message = error?.detail || error?.message || JSON.stringify(error);
    throw new ApiError(response.status, message, error);
  }
  const me: MeResponse = await response.json();
  const apiHost = baseUrl.endsWith('/api') ? baseUrl.slice(0, -4) : baseUrl;
  try {
    response.headers.forEach((value: string, key: string) => {
      if (key.toLowerCase() === 'set-cookie')
        CookieManager.setFromResponse(apiHost, value).catch(() => {});
    });
  } catch {
    const single = response.headers.get('set-cookie');
    if (single) CookieManager.setFromResponse(apiHost, single).catch(() => {});
  }
  const user = { id: me.id, email: me.email, username: me.email };
  useAuthStore.getState().setAuth(user, me.profile, me.roles, me);
  return me;
}

export type DeletionReason =
  'NOT_USING' | 'NOT_SATISFIED' | 'PROBLEMS' | 'DOES_NOT_MEET_NEEDS' | 'OTHER';

export async function deleteAccount(reason: DeletionReason, reasonDetail?: string) {
  await apiRequest('/accounts/me/delete/', {
    method: 'DELETE',
    body: JSON.stringify({ reason, reason_detail: reasonDetail ?? '' }),
  });
  // Limpa estado local após exclusão bem-sucedida
  try {
    await CookieManager.clearAll();
  } catch {}
  await useAuthStore.getState().clearAuth();
  await logoutRevenueCat();
}
