/**
 * Testes do authStore (Zustand)
 * Acessa o store diretamente via getState/setState.
 */
import { useAuthStore } from '@/store/authStore';
import type { User, Profile, UserRole } from '@/types/auth';

const fakeUser: User = { id: 'u1', email: 'test@nexus.com', username: 'test@nexus.com' };

const fakeProfile: Profile = {
  id: 'p1',
  first_name: 'Test',
  last_name: 'User',
  full_name: 'Test User',
  cpf: null,
  phone: null,
  avatar_url: null,
  birth_date: null,
  city: null,
  state: null,
  is_mesario: false,
  is_jurado: false,
  is_military: false,
  pcd: false,
  raca_cor: null,
  education_level: null,
};

const fakeRoles: UserRole[] = ['participant'];

beforeEach(() => {
  useAuthStore.setState({ user: null, profile: null, roles: [], isLoading: true });
});

describe('authStore — estado inicial', () => {
  it('user é null inicialmente', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('profile é null inicialmente', () => {
    expect(useAuthStore.getState().profile).toBeNull();
  });

  it('roles é array vazio inicialmente', () => {
    expect(useAuthStore.getState().roles).toEqual([]);
  });

  it('isLoading começa true', () => {
    expect(useAuthStore.getState().isLoading).toBe(true);
  });
});

describe('authStore — setAuth', () => {
  it('define user, profile e roles', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    const state = useAuthStore.getState();
    expect(state.user).toEqual(fakeUser);
    expect(state.profile).toEqual(fakeProfile);
    expect(state.roles).toEqual(fakeRoles);
  });

  it('define isLoading como false após setAuth', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  it('permite definir roles múltiplos', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, ['creator', 'participant']);
    const { roles } = useAuthStore.getState();
    expect(roles).toContain('creator');
    expect(roles).toContain('participant');
  });

  it('sobrescreve user anterior', () => {
    const user2: User = { id: 'u2', email: 'outro@nexus.com', username: 'outro@nexus.com' };
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    useAuthStore.getState().setAuth(user2, fakeProfile, fakeRoles);
    expect(useAuthStore.getState().user?.id).toBe('u2');
  });
});

describe('authStore — clearAuth', () => {
  it('limpa user após clearAuth', async () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    await useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('limpa profile após clearAuth', async () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    await useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().profile).toBeNull();
  });

  it('limpa roles após clearAuth', async () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, fakeRoles);
    await useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().roles).toEqual([]);
  });

  it('isLoading false após clearAuth', async () => {
    await useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().isLoading).toBe(false);
  });
});

describe('authStore — helpers de role', () => {
  it('roles inclui creator quando definido', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, ['creator']);
    expect(useAuthStore.getState().roles.includes('creator')).toBe(true);
  });

  it('roles não inclui creator quando participant', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, ['participant']);
    expect(useAuthStore.getState().roles.includes('creator')).toBe(false);
  });

  it('admin pode estar junto com outros roles', () => {
    useAuthStore.getState().setAuth(fakeUser, fakeProfile, ['admin', 'creator', 'participant']);
    const { roles } = useAuthStore.getState();
    expect(roles).toContain('admin');
    expect(roles).toHaveLength(3);
  });
});
