import { useAuthStore } from '@/store/authStore';

/**
 * Retorna o estado de assinatura do usuário com base nos dados do backend.
 *
 * Campos vindos de /accounts/me/:
 *   has_platform_access     → sempre true (plano gratuito permanente)
 *   has_active_subscription → true se possui assinatura paga ativa
 *   signup_plan             → plano escolhido no cadastro
 */
export function useSubscription() {
  const user = useAuthStore((s) => s.user);
  const hasPlatformAccess: boolean = (useAuthStore as any)((s: any) => s.hasPlatformAccess ?? true);
  const hasActiveSubscription: boolean = (useAuthStore as any)(
    (s: any) => s.hasActiveSubscription ?? false,
  );

  return {
    isLoggedIn: !!user,
    hasPlatformAccess,
    hasActiveSubscription,
    /** sempre false — período de teste removido, plano gratuito é permanente */
    trialExpiredNoPlan: false,
  };
}
