import { create } from 'zustand';
import { User, Profile, UserRole, MeResponse } from '@/types/auth';
import { apiRequest } from '@/api/client';
import CookieManager from '@react-native-cookies/cookies';
import { resetFreePlanBannerDismissal } from '@/services/freePlanBanner';

interface AuthStore {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  isLoading: boolean;
  trialActive: boolean;
  trialDaysRemaining: number;
  hasPlatformAccess: boolean;
  hasActiveSubscription: boolean;
  canAccessSimulados: boolean | null;
  signupPlan: string | null;
  loadMe: () => Promise<void>;
  setAuth: (user: User, profile: Profile, roles: UserRole[], me?: MeResponse) => void;
  clearAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  roles: [],
  isLoading: true,
  trialActive: false,
  trialDaysRemaining: 0,
  hasPlatformAccess: true,
  hasActiveSubscription: false,
  canAccessSimulados: null,
  signupPlan: null,

  loadMe: async () => {
    try {
      const data = await apiRequest<MeResponse>('/accounts/me/');
      const user: User = { id: data.id, email: data.email, username: data.email };
      set({
        user,
        profile: data.profile,
        roles: data.roles,
        isLoading: false,
        trialActive: data.trial_is_active ?? false,
        trialDaysRemaining: data.trial_days_remaining ?? 0,
        hasPlatformAccess: data.has_platform_access ?? true,
        hasActiveSubscription: data.has_active_subscription ?? false,
        canAccessSimulados: data.can_access_simulados ?? null,
        signupPlan: data.signup_plan ?? null,
      });
    } catch {
      set({
        user: null,
        profile: null,
        roles: [],
        isLoading: false,
        hasActiveSubscription: false,
        canAccessSimulados: null,
      });
    }
  },

  // Chamado apenas no login (e-mail/senha, cadastro, Google): novo login,
  // então o aviso do plano gratuito volta a aparecer uma vez.
  setAuth: (user, profile, roles, me) => {
    resetFreePlanBannerDismissal();
    set({
      user,
      profile,
      roles,
      isLoading: false,
      trialActive: me?.trial_is_active ?? false,
      trialDaysRemaining: me?.trial_days_remaining ?? 0,
      hasPlatformAccess: me?.has_platform_access ?? true,
      hasActiveSubscription: me?.has_active_subscription ?? false,
      canAccessSimulados: me?.can_access_simulados ?? null,
      signupPlan: me?.signup_plan ?? null,
    });
  },

  clearAuth: async () => {
    try {
      await CookieManager.clearAll();
    } catch {}
    await resetFreePlanBannerDismissal();
    set({
      user: null,
      profile: null,
      roles: [],
      isLoading: false,
      trialActive: false,
      trialDaysRemaining: 0,
      hasPlatformAccess: true,
      hasActiveSubscription: false,
      canAccessSimulados: null,
      signupPlan: null,
    });
  },
}));
