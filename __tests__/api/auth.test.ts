/**
 * Testes de API — auth.ts
 * Cobre: login, register, forgotPassword, resetPassword, changePassword, logout
 */

const mockFetch = jest.fn();
globalThis.fetch = mockFetch;

const mockSetAuth = jest.fn();
const mockClearAuth = jest.fn();

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn().mockResolvedValue({}),
  set: jest.fn().mockResolvedValue(undefined),
  clearAll: jest.fn().mockResolvedValue(undefined),
  setFromResponse: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('@/store/authStore', () => ({
  useAuthStore: {
    getState: jest.fn(() => ({
      setAuth: mockSetAuth,
      clearAuth: mockClearAuth,
    })),
  },
}));

function mockOk(data: unknown, status = 200) {
  const body = JSON.stringify(data);
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status,
    text: async () => body,
    json: async () => data,
    headers: { get: () => null },
  });
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const authModule = require('@/api/auth') as typeof import('@/api/auth');
const {
  login,
  register,
  forgotPassword,
  resetPassword,
  changePassword,
  logout,
  logoutAllSessions,
} = authModule;

beforeEach(() => {
  mockFetch.mockReset();
  mockSetAuth.mockReset();
  mockClearAuth.mockReset();
});

// ─── login ────────────────────────────────────────────────────────────────────

describe('login', () => {
  const fakeMe = {
    id: 'usr-1',
    email: 'teste@email.com',
    profile: { first_name: 'Teste', last_name: 'User', full_name: 'Teste User' },
    roles: ['participant'],
  };

  it('faz POST /accounts/login/ com email e senha', async () => {
    mockOk(fakeMe);
    await login('teste@email.com', 'senha123');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/login/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body).toEqual({ email: 'teste@email.com', password: 'senha123' });
  });

  it('chama setAuth com dados do usuário após login', async () => {
    mockOk(fakeMe);
    await login('teste@email.com', 'senha123');
    expect(mockSetAuth).toHaveBeenCalledWith(
      { id: fakeMe.id, email: fakeMe.email, username: fakeMe.email },
      fakeMe.profile,
      fakeMe.roles,
      fakeMe,
    );
  });

  it('retorna o MeResponse completo', async () => {
    mockOk(fakeMe);
    const result = await login('teste@email.com', 'senha123');
    expect(result.id).toBe('usr-1');
    expect(result.email).toBe('teste@email.com');
  });

  it('lança erro em credenciais inválidas (401)', async () => {
    const fail = {
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ detail: 'Credenciais inválidas' }),
      json: async () => ({ detail: 'Credenciais inválidas' }),
      headers: { get: () => null },
    };
    mockFetch.mockResolvedValueOnce(fail);
    // tentativa de refresh também falha
    mockFetch.mockResolvedValue(fail);
    await expect(login('wrong@email.com', 'wrong')).rejects.toThrow();
  });
});

// ─── register ─────────────────────────────────────────────────────────────────

describe('register', () => {
  const fakeMe = {
    id: 'usr-2',
    email: 'novo@email.com',
    profile: { first_name: 'Novo', last_name: 'Usuario', full_name: 'Novo Usuario' },
    roles: ['participant'],
  };

  it('faz POST /accounts/register/ e depois POST /accounts/login/', async () => {
    mockOk(null, 201); // register
    mockOk(fakeMe); // login automático
    await register({
      email: 'novo@email.com',
      password: 'senha123',
      first_name: 'Novo',
      last_name: 'Usuario',
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/register/');
    expect(mockFetch.mock.calls[1][0]).toContain('/accounts/login/');
  });

  it('inclui campos opcionais no payload de registro', async () => {
    mockOk(null, 201);
    mockOk(fakeMe);
    await register({
      email: 'novo@email.com',
      password: 'senha123',
      first_name: 'Novo',
      last_name: 'Usuario',
      state: 'SP',
      city: 'São Paulo',
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.state).toBe('SP');
    expect(body.city).toBe('São Paulo');
  });
});

// ─── forgotPassword ───────────────────────────────────────────────────────────

describe('forgotPassword', () => {
  it('faz POST /accounts/forgot-password/ com email', async () => {
    mockOk({ detail: 'E-mail enviado' });
    await forgotPassword('teste@email.com');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/forgot-password/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.email).toBe('teste@email.com');
  });
});

// ─── resetPassword ────────────────────────────────────────────────────────────

describe('resetPassword', () => {
  it('faz POST /accounts/reset-password/ com token e novas senhas', async () => {
    mockOk({ detail: 'Senha redefinida' });
    await resetPassword('tok-abc', 'novaSenha1', 'novaSenha1');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/reset-password/');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.token).toBe('tok-abc');
    expect(body.password).toBe('novaSenha1');
    expect(body.password_confirm).toBe('novaSenha1');
  });
});

// ─── changePassword ───────────────────────────────────────────────────────────

describe('changePassword', () => {
  it('faz POST /accounts/change-password/ com senhas', async () => {
    mockOk({ detail: 'Senha alterada' });
    await changePassword('senhaAntiga', 'senhaNova', 'senhaNova');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/change-password/');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.old_password).toBe('senhaAntiga');
    expect(body.new_password).toBe('senhaNova');
    expect(body.confirm_password).toBe('senhaNova');
  });
});

// ─── logout ───────────────────────────────────────────────────────────────────

describe('logout', () => {
  it('faz POST /accounts/logout/ e chama clearAuth', async () => {
    mockOk({ detail: 'Logout realizado' });
    await logout();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/logout/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    expect(mockClearAuth).toHaveBeenCalled();
  });

  it('chama clearAuth mesmo se a requisição falhar (try/finally)', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));
    // O erro de rede é propagado, mas o finally garante que clearAuth seja chamado
    await expect(logout()).rejects.toThrow('Network error');
    expect(mockClearAuth).toHaveBeenCalled();
  });
});

describe('logoutAllSessions', () => {
  it('faz POST /accounts/logout-all/ e depois o logout local', async () => {
    mockOk({ detail: 'Sessões encerradas' });
    mockOk({ detail: 'Logout realizado' });
    await logoutAllSessions();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/logout-all/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    expect(mockFetch.mock.calls[1][0]).toContain('/accounts/logout/');
    expect(mockClearAuth).toHaveBeenCalled();
  });

  it('se o servidor não tiver a rota, ainda faz o logout local', async () => {
    mockFetch.mockRejectedValueOnce(new Error('404'));
    mockOk({ detail: 'Logout realizado' });
    await logoutAllSessions();
    expect(mockFetch.mock.calls[1][0]).toContain('/accounts/logout/');
    expect(mockClearAuth).toHaveBeenCalled();
  });
});
