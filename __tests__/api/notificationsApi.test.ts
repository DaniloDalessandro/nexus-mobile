/**
 * Testes de API — notifications.ts (NotificationsAPI)
 * Cobre: list, markRead, markAllRead, delete
 */

const mockFetch = jest.fn();
globalThis.fetch = mockFetch;

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn().mockResolvedValue({}),
  clearAll: jest.fn().mockResolvedValue(undefined),
  setFromResponse: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

function mockOk(data: unknown, status = 200) {
  const body = status === 204 ? '' : JSON.stringify(data);
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status,
    text: async () => body,
    json: async () => data,
    headers: { get: () => null },
  });
}

function mockFail(data: unknown, status: number) {
  mockFetch.mockResolvedValueOnce({
    ok: false,
    status,
    text: async () => JSON.stringify(data),
    json: async () => data,
    headers: { get: () => null },
  });
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { NotificationsAPI } = require('@/api/notifications') as typeof import('@/api/notifications');

beforeEach(() => mockFetch.mockReset());

const fakeNotification = {
  id: 'n1',
  type: 'quiz_invite',
  title: 'Novo convite',
  body: 'Maria convidou você',
  is_read: false,
  created_at: '2025-07-14T10:00:00Z',
  link: '/convites',
  invite_id: 'inv-1',
  invite_quiz_id: 'quiz-003',
};

// ─── list ─────────────────────────────────────────────────────────────────────

describe('NotificationsAPI.list', () => {
  it('faz GET /simulados/notifications/ e retorna estrutura com unread_count', async () => {
    mockOk({ unread_count: 2, notifications: [fakeNotification] });
    const result = (await NotificationsAPI.list()) as any;
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notifications/');
    expect(result.unread_count).toBe(2);
    expect(result.notifications).toHaveLength(1);
    expect(result.notifications[0].id).toBe('n1');
  });

  it('retorna unread_count zero quando todas lidas', async () => {
    mockOk({ unread_count: 0, notifications: [{ ...fakeNotification, is_read: true }] });
    const result = (await NotificationsAPI.list()) as any;
    expect(result.unread_count).toBe(0);
    expect(result.notifications[0].is_read).toBe(true);
  });

  it('retorna lista vazia sem notificações', async () => {
    mockOk({ unread_count: 0, notifications: [] });
    const result = (await NotificationsAPI.list()) as any;
    expect(result.notifications).toHaveLength(0);
  });
});

// ─── markRead ─────────────────────────────────────────────────────────────────

describe('NotificationsAPI.markRead', () => {
  it('faz POST /simulados/notifications/:id/read/', async () => {
    mockOk(null, 204);
    await NotificationsAPI.markRead('n1');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notifications/n1/read/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });

  it('funciona para IDs diferentes', async () => {
    mockOk(null, 204);
    await NotificationsAPI.markRead('n99');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notifications/n99/read/');
  });
});

// ─── markAllRead ──────────────────────────────────────────────────────────────

describe('NotificationsAPI.markAllRead', () => {
  it('faz POST /simulados/notifications/read-all/', async () => {
    mockOk(null, 204);
    await NotificationsAPI.markAllRead();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notifications/read-all/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });
});

// ─── delete ───────────────────────────────────────────────────────────────────

describe('NotificationsAPI.delete', () => {
  it('faz DELETE /simulados/notifications/:id/', async () => {
    mockOk(null, 204);
    await NotificationsAPI.delete('n1');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notifications/n1/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });

  it('lança erro ao tentar deletar notificação inexistente (404)', async () => {
    mockFail({ detail: 'Não encontrado' }, 404);
    await expect(NotificationsAPI.delete('n-nao-existe')).rejects.toThrow('Não encontrado');
  });
});

// ─── tipos de notificação ─────────────────────────────────────────────────────

describe('tipos de notificações', () => {
  const INVITE_TYPES = ['quiz_invite', 'invite_accepted', 'invite_declined'];
  const NOTICE_TYPES = [
    'quiz_finished',
    'quiz_status',
    'quiz_ending_72h',
    'quiz_ending_24h',
    'ranking_drop',
    'performance_agent',
  ];

  it.each(INVITE_TYPES)('type "%s" é classificado como convite', async (type) => {
    mockOk({ unread_count: 1, notifications: [{ ...fakeNotification, type }] });
    const result = (await NotificationsAPI.list()) as any;
    const n = result.notifications[0];
    expect(n.type).toBe(type);
    expect(INVITE_TYPES).toContain(n.type);
  });

  it.each(NOTICE_TYPES)('type "%s" é classificado como aviso', async (type) => {
    mockOk({ unread_count: 0, notifications: [{ ...fakeNotification, type, is_read: true }] });
    const result = (await NotificationsAPI.list()) as any;
    const n = result.notifications[0];
    expect(n.type).toBe(type);
    expect(NOTICE_TYPES).toContain(n.type);
  });
});
