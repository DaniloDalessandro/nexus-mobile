/**
 * Serviço de assinatura (RevenueCat + verificação no backend).
 */
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';
import { apiRequest } from '@/api/client';
import {
  configureRevenueCat,
  purchasePackage,
  restorePurchases,
  reconcileSubscription,
  syncSubscriptionWithBackend,
  logoutRevenueCat,
  __resetRevenueCatStateForTests,
} from '@/services/subscription';

jest.mock('@/api/client', () => ({ apiRequest: jest.fn() }));

const mockApi = apiRequest as jest.Mock;
const P = Purchases as unknown as Record<string, jest.Mock>;

beforeEach(() => {
  jest.clearAllMocks();
  __resetRevenueCatStateForTests();
  (Platform as any).OS = 'android';
});

describe('configureRevenueCat', () => {
  it('configura uma vez e identifica o usuário com o id do backend', async () => {
    await configureRevenueCat('user-1');
    await configureRevenueCat('user-1');
    expect(P.configure).toHaveBeenCalledTimes(1);
    expect(P.logIn).toHaveBeenCalledTimes(1);
    expect(P.logIn).toHaveBeenCalledWith('user-1');
  });

  it('troca o usuário quando outra pessoa entra no mesmo aparelho', async () => {
    await configureRevenueCat('user-1');
    await configureRevenueCat('user-2');
    expect(P.configure).toHaveBeenCalledTimes(1);
    expect(P.logIn).toHaveBeenLastCalledWith('user-2');
  });

  it('depois do logout, o mesmo usuário é identificado de novo', async () => {
    await configureRevenueCat('user-1');
    await logoutRevenueCat();
    await configureRevenueCat('user-1');
    expect(P.logOut).toHaveBeenCalledTimes(1);
    expect(P.logIn).toHaveBeenCalledTimes(2);
  });

  it('não faz nada fora do Android', async () => {
    (Platform as any).OS = 'ios';
    await configureRevenueCat('user-1');
    expect(P.configure).not.toHaveBeenCalled();
  });
});

describe('syncSubscriptionWithBackend', () => {
  it('chama POST /accounts/subscription/verify/ sem mandar dados da compra', async () => {
    mockApi.mockResolvedValueOnce({ has_active_subscription: true });
    await expect(syncSubscriptionWithBackend()).resolves.toBe(true);
    expect(mockApi).toHaveBeenCalledWith('/accounts/subscription/verify/', { method: 'POST' });
  });

  it('retorna false se o backend não reconhecer ou falhar', async () => {
    mockApi.mockResolvedValueOnce({ has_active_subscription: false });
    await expect(syncSubscriptionWithBackend()).resolves.toBe(false);
    mockApi.mockRejectedValueOnce(new Error('503'));
    await expect(syncSubscriptionWithBackend()).resolves.toBe(false);
  });
});

describe('purchasePackage / restorePurchases', () => {
  it('compra e sincroniza com o backend', async () => {
    mockApi.mockResolvedValueOnce({ has_active_subscription: true });
    const res = await purchasePackage({ product: { identifier: 'nexusai_monthly' } } as any);
    expect(P.purchasePackage).toHaveBeenCalled();
    expect(res.synced).toBe(true);
  });

  it('compra cancelada não chama o backend', async () => {
    P.purchasePackage.mockRejectedValueOnce({ userCancelled: true });
    await expect(purchasePackage({} as any)).rejects.toEqual({ userCancelled: true });
    expect(mockApi).not.toHaveBeenCalled();
  });

  it('restaurar também sincroniza', async () => {
    mockApi.mockResolvedValueOnce({ has_active_subscription: false });
    const res = await restorePurchases();
    expect(P.restorePurchases).toHaveBeenCalled();
    expect(res.synced).toBe(false);
  });
});

describe('reconcileSubscription', () => {
  const comPro = { entitlements: { active: { pro_access: {} } } };

  it('sincroniza quando a loja diz que é assinante e o backend não', async () => {
    P.getCustomerInfo.mockResolvedValueOnce(comPro);
    mockApi.mockResolvedValueOnce({ has_active_subscription: true });
    await expect(reconcileSubscription(false)).resolves.toBe(true);
    expect(mockApi).toHaveBeenCalledTimes(1);
  });

  it('não chama nada se o backend já reconhece', async () => {
    await expect(reconcileSubscription(true)).resolves.toBe(false);
    expect(P.getCustomerInfo).not.toHaveBeenCalled();
    expect(mockApi).not.toHaveBeenCalled();
  });

  it('não chama o backend se a loja não tem assinatura', async () => {
    await expect(reconcileSubscription(false)).resolves.toBe(false);
    expect(mockApi).not.toHaveBeenCalled();
  });
});
