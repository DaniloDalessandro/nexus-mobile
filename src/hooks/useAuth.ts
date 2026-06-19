import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const roles = useAuthStore((s) => s.roles);
  return {
    user,
    profile,
    roles,
    isAdmin: roles.includes('admin'),
    isCreator: roles.includes('creator') || roles.includes('admin'),
    isParticipant: roles.includes('participant'),
  };
}
