/**
 * RevenueCat subscription service
 * Docs: https://www.revenuecat.com/docs/getting-started/installation/reactnative
 *
 * Product IDs devem ser criados no Google Play Console → Monetizar → Assinaturas
 * e espelhados aqui e no RevenueCat dashboard.
 */
import Purchases, { PurchasesPackage, CustomerInfo, LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';
import { apiRequest } from '@/api/client';

// Chaves do RevenueCat — substitua após criar conta em revenuecat.com
const RC_GOOGLE_KEY = process.env.EXPO_PUBLIC_RC_GOOGLE_KEY ?? 'goog_SUBSTITUIR_PELA_SUA_CHAVE';

export const ENTITLEMENT_PRO = 'pro_access';

export const PRODUCT_IDS = {
  monthly: 'nexusai_monthly',
  quarterly: 'nexusai_quarterly',
  yearly: 'nexusai_yearly',
} as const;

export type PlanType = keyof typeof PRODUCT_IDS | 'free';

let _configured = false;

export async function configureRevenueCat(userId?: string) {
  if (_configured) return;
  if (Platform.OS !== 'android') return;

  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  await Purchases.configure({ apiKey: RC_GOOGLE_KEY });

  if (userId) await Purchases.logIn(userId);
  _configured = true;
}

export async function getAvailablePackages(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? [];
  } catch {
    return [];
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  try {
    await apiRequest('/accounts/subscription/verify/', {
      method: 'POST',
      body: JSON.stringify({ purchase_token: pkg.product.identifier, platform: 'android' }),
    });
  } catch {}
  return customerInfo;
}

export async function restorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}

export async function hasProAccess(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return info.entitlements.active[ENTITLEMENT_PRO] !== undefined;
  } catch {
    return false;
  }
}

export async function identifyUser(userId: string) {
  try {
    if (!_configured) await configureRevenueCat(userId);
    else await Purchases.logIn(userId);
  } catch {}
}

export async function logoutRevenueCat() {
  try {
    await Purchases.logOut();
  } catch {}
}
