/**
 * Testes de API — notificações e autenticação.
 * Mock de fetch para simular respostas da API.
 */
import { fakeNotifications, fakeMe, fakeQuizzes } from '@/mocks/fixtures';

// Mock fetch globalmente
const mockFetch = jest.fn();
globalThis.fetch = mockFetch;

function mockResponse(data: unknown, status = 200) {
  const body = JSON.stringify(data);
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    text: async () => body,
    json: async () => data,
    headers: { get: () => null },
  } as any);
}

// Mock da dependência de cookies para que apiRequest não quebre
jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn().mockResolvedValue({}),
  set: jest.fn().mockResolvedValue(undefined),
  clearAll: jest.fn().mockResolvedValue(undefined),
  setFromResponse: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

// Import after mocks (jest.mock hoisting requires require here)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { apiRequest } = require('@/api/client') as typeof import('@/api/client');

beforeEach(() => {
  mockFetch.mockReset();
});

describe('GET /accounts/me/', () => {
  it('retorna dados do usuário quando 200', async () => {
    mockResponse(fakeMe);
    const data = (await apiRequest('/accounts/me/')) as any;
    expect(data.id).toBe('usr-001');
    expect(data.email).toBe('joao.silva@email.com');
    expect(data.profile).toBeDefined();
    expect(data.roles).toContain('creator');
  });
});

describe('GET /simulados/notifications/', () => {
  it('retorna lista de notificações', async () => {
    const payload = { unread_count: 2, notifications: fakeNotifications.slice(0, 2) };
    mockResponse(payload);
    const data = (await apiRequest('/simulados/notifications/')) as any;
    expect(data.unread_count).toBe(2);
    expect(data.notifications).toHaveLength(2);
  });

  it('retorna lista vazia quando sem notificações', async () => {
    mockResponse({ unread_count: 0, notifications: [] });
    const data = (await apiRequest('/simulados/notifications/')) as any;
    expect(data.notifications).toHaveLength(0);
    expect(data.unread_count).toBe(0);
  });

  it('lança ApiError em 401', async () => {
    const fail401 = {
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ detail: 'Não autenticado' }),
      json: async () => ({ detail: 'Não autenticado' }),
      headers: { get: () => null },
    };
    mockFetch.mockResolvedValueOnce(fail401 as any);
    // apiRequest tenta refresh token — mockear todas as chamadas subsequentes
    mockFetch.mockResolvedValue(fail401 as any);
    await expect(apiRequest('/simulados/notifications/')).rejects.toThrow();
  });
});

describe('GET /simulados/', () => {
  it('retorna lista de simulados paginada', async () => {
    mockResponse({ results: fakeQuizzes, count: fakeQuizzes.length });
    const data = (await apiRequest('/simulados/')) as any;
    expect(data.results).toHaveLength(fakeQuizzes.length);
    expect(data.count).toBe(fakeQuizzes.length);
  });
});

describe('POST /simulados/notifications/:id/read/', () => {
  it('retorna ok ao marcar como lida', async () => {
    mockResponse({ detail: 'ok' });
    const data = (await apiRequest('/simulados/notifications/n1/read/', { method: 'POST' })) as any;
    expect(data.detail).toBe('ok');
  });
});

describe('fakeMe fixture', () => {
  it('tem estrutura correta', () => {
    expect(fakeMe.id).toBeDefined();
    expect(fakeMe.email).toBeDefined();
    expect(fakeMe.profile).toBeDefined();
    expect(fakeMe.roles).toBeInstanceOf(Array);
  });

  it('profile tem campos obrigatórios', () => {
    expect(fakeMe.profile.first_name).toBeTruthy();
    expect(fakeMe.profile.last_name).toBeTruthy();
  });
});

describe('fakeNotifications fixture', () => {
  it('cada notificação tem id, title, body, is_read', () => {
    for (const n of fakeNotifications) {
      expect(n.id).toBeDefined();
      expect(n.title).toBeDefined();
      expect(n.body).toBeDefined();
      expect(typeof n.is_read).toBe('boolean');
    }
  });

  it('alguma notificação não lida existe', () => {
    expect(fakeNotifications.some((n) => !n.is_read)).toBe(true);
  });
});
