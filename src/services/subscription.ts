/**
 * RevenueCat subscription service
 * Docs: https://www.revenuecat.com/docs/getting-started/installation/reactnative
 *
 * Product IDs devem ser criados no Google Play Console → Monetizar → Assinaturas
 * e espelhados aqui e no RevenueCat dashboard.
 *
 * Quem decide se o usuário é assinante é o BACKEND (has_active_subscription do /me).
 * Depois de comprar ou restaurar, o app pede ao backend para conferir no RevenueCat
 * (POST /accounts/subscription/verify/); o backend consulta o RevenueCat pelo id do
 * usuário — por isso o app precisa fazer Purchases.logIn com o MESMO id do backend.
 */
import Purchases, { PurchasesPackage, CustomerInfo, LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';
import { apiRequest } from '@/api/client';

const RC_GOOGLE_KEY = process.env.EXPO_PUBLIC_RC_GOOGLE_KEY ?? 'goog_SUBSTITUIR_PELA_SUA_CHAVE';

export const ENTITLEMENT_PRO = 'pro_access';

export const PRODUCT_IDS = {
  monthly: 'nexusai_monthly',
  quarterly: 'nexusai_quarterly',
  yearly: 'nexusai_yearly',
} as const;

export type PlanType = keyof typeof PRODUCT_IDS | 'free';

let _configured = false;
let _currentUserId: string | null = null;

/**
 * Configura o RevenueCat e identifica o usuário. Pode ser chamada de novo quando
 * outra pessoa entrar no mesmo aparelho: troca o usuário com logIn.
 */
export async function configureRevenueCat(userId?: string) {
  if (Platform.OS !== 'android') return;

  if (!_configured) {
    if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    await Purchases.configure({ apiKey: RC_GOOGLE_KEY });
    _configured = true;
  }

  if (userId && userId !== _currentUserId) {
    await Purchases.logIn(userId);
    _currentUserId = userId;
  }
}

export async function getAvailablePackages(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? [];
  } catch {
    return [];
  }
}

/**
 * Pede ao backend para conferir a assinatura no RevenueCat.
 * Retorna true se o backend passou a reconhecer a assinatura.
 */
export async function syncSubscriptionWithBackend(): Promise<boolean> {
  try {
    const res = await apiRequest<{ has_active_subscription: boolean }>(
      '/accounts/subscription/verify/',
      { method: 'POST' },
    );
    return !!res?.has_active_subscription;
  } catch {
    return false;
  }
}

/** Compra o pacote na loja e sincroniza com o backend. */
export async function purchasePackage(
  pkg: PurchasesPackage,
): Promise<{ customerInfo: CustomerInfo; synced: boolean }> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  const synced = await syncSubscriptionWithBackend();
  return { customerInfo, synced };
}

/** Restaura compras da loja e sincroniza com o backend. */
export async function restorePurchases(): Promise<{ customerInfo: CustomerInfo; synced: boolean }> {
  const customerInfo = await Purchases.restorePurchases();
  const synced = await syncSubscriptionWithBackend();
  return { customerInfo, synced };
}

export async function hasProAccess(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return info.entitlements.active[ENTITLEMENT_PRO] !== undefined;
  } catch {
    return false;
  }
}

/**
 * Se a loja diz que o usuário é assinante mas o backend não, sincroniza.
 * Conserta quem comprou quando a verificação ainda não existia no backend.
 * Retorna true quando houve sincronização com sucesso.
 */
export async function reconcileSubscription(backendHasSubscription: boolean): Promise<boolean> {
  if (Platform.OS !== 'android' || backendHasSubscription) return false;
  if (!(await hasProAccess())) return false;
  return syncSubscriptionWithBackend();
}

/** Desassocia o usuário do RevenueCat (chamar no logout). */
export async function logoutRevenueCat() {
  _currentUserId = null;
  if (!_configured) return;
  try {
    await Purchases.logOut();
  } catch {
    // logOut falha se o usuário atual já for anônimo — sem problema
  }
}

/** Só para testes. */
export function __resetRevenueCatStateForTests() {
  _configured = false;
  _currentUserId = null;
}
