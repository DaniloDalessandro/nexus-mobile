import { create } from 'zustand';
import { User, Profile, UserRole, MeResponse } from '@/types/auth';
import { apiRequest } from '@/api/client';
import CookieManager from '@react-native-cookies/cookies';

interface AuthStore {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  isLoading: boolean;
  loadMe: () => Promise<void>;
  setAuth: (user: User, profile: Profile, roles: UserRole[]) => void;
  clearAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  roles: [],
  isLoading: true,

  loadMe: async () => {
    try {
      const data = await apiRequest<MeResponse>('/accounts/me/');
      const user: User = { id: data.id, email: data.email, username: data.email };
      set({ user, profile: data.profile, roles: data.roles, isLoading: false });
    } catch {
      set({ user: null, profile: null, roles: [], isLoading: false });
    }
  },

  setAuth: (user, profile, roles) => set({ user, profile, roles, isLoading: false }),

  clearAuth: async () => {
    try {
      await CookieManager.clearAll();
    } catch {}
    set({ user: null, profile: null, roles: [], isLoading: false });
  },
}));
