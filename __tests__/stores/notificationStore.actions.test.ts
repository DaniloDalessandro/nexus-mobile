/**
 * Ações do notificationStore que chamam a API (apiRequest mockado).
 */
import { useNotificationStore } from '@/store/notificationStore';
import { apiRequest } from '@/api/client';
import type { AppNotification } from '@/types/notification';

jest.mock('@/api/client', () => ({
  apiRequest: jest.fn(),
}));

const mockApi = apiRequest as jest.MockedFunction<typeof apiRequest>;

const makeNotif = (id: string, is_read = false): AppNotification => ({
  id,
  type: 'quiz_status',
  title: `Notificação ${id}`,
  body: `Mensagem ${id}`,
  is_read,
  created_at: '2026-07-15T10:00:00Z',
  link: null,
  invite_id: null,
  invite_quiz_id: null,
});

const state = () => useNotificationStore.getState();

beforeEach(() => {
  mockApi.mockReset();
  useNotificationStore.setState({ notifications: [], unreadCount: 0, isLoading: false });
});

describe('loadNotifications', () => {
  it('aceita a resposta em lista e conta as não lidas', async () => {
    mockApi.mockResolvedValueOnce([makeNotif('a'), makeNotif('b', true), makeNotif('c')]);
    await state().loadNotifications();
    expect(mockApi).toHaveBeenCalledWith('/simulados/notifications/');
    expect(state().notifications).toHaveLength(3);
    expect(state().unreadCount).toBe(2);
    expect(state().isLoading).toBe(false);
  });

  it('usa o unread_count da resposta em objeto', async () => {
    mockApi.mockResolvedValueOnce({ notifications: [makeNotif('a')], unread_count: 7 });
    await state().loadNotifications();
    expect(state().notifications).toHaveLength(1);
    expect(state().unreadCount).toBe(7);
  });

  it('calcula as não lidas quando o objeto não traz unread_count', async () => {
    mockApi.mockResolvedValueOnce({ notifications: [makeNotif('a'), makeNotif('b', true)] });
    await state().loadNotifications();
    expect(state().unreadCount).toBe(1);
  });

  it('trata objeto sem notifications como lista vazia', async () => {
    mockApi.mockResolvedValueOnce({});
    await state().loadNotifications();
    expect(state().notifications).toEqual([]);
    expect(state().unreadCount).toBe(0);
  });

  it('em erro, só desliga o loading e mantém o estado', async () => {
    useNotificationStore.setState({ notifications: [makeNotif('x')], unreadCount: 1 });
    mockApi.mockRejectedValueOnce(new Error('falha de rede'));
    await state().loadNotifications();
    expect(state().isLoading).toBe(false);
    expect(state().notifications).toHaveLength(1);
    expect(state().unreadCount).toBe(1);
  });
});

describe('markRead', () => {
  it('marca só a notificação indicada e decrementa o contador', async () => {
    useNotificationStore.setState({
      notifications: [makeNotif('a'), makeNotif('b')],
      unreadCount: 2,
    });
    mockApi.mockResolvedValueOnce(undefined);
    await state().markRead('a');
    expect(mockApi).toHaveBeenCalledWith('/simulados/notifications/a/read/', { method: 'POST' });
    expect(state().notifications.find((n) => n.id === 'a')?.is_read).toBe(true);
    expect(state().notifications.find((n) => n.id === 'b')?.is_read).toBe(false);
    expect(state().unreadCount).toBe(1);
  });

  it('não deixa o contador negativo', async () => {
    useNotificationStore.setState({ notifications: [makeNotif('a', true)], unreadCount: 0 });
    mockApi.mockResolvedValueOnce(undefined);
    await state().markRead('a');
    expect(state().unreadCount).toBe(0);
  });

  it('não altera o estado se a API falhar', async () => {
    useNotificationStore.setState({ notifications: [makeNotif('a')], unreadCount: 1 });
    mockApi.mockRejectedValueOnce(new Error('500'));
    await expect(state().markRead('a')).rejects.toThrow('500');
    expect(state().notifications[0].is_read).toBe(false);
    expect(state().unreadCount).toBe(1);
  });
});

describe('markAllRead', () => {
  it('marca todas como lidas e zera o contador', async () => {
    useNotificationStore.setState({
      notifications: [makeNotif('a'), makeNotif('b')],
      unreadCount: 2,
    });
    mockApi.mockResolvedValueOnce(undefined);
    await state().markAllRead();
    expect(mockApi).toHaveBeenCalledWith('/simulados/notifications/read-all/', { method: 'POST' });
    expect(state().notifications.every((n) => n.is_read)).toBe(true);
    expect(state().unreadCount).toBe(0);
  });
});

describe('deleteNotification', () => {
  it('remove a notificação e decrementa se ela não estava lida', async () => {
    useNotificationStore.setState({
      notifications: [makeNotif('a'), makeNotif('b')],
      unreadCount: 2,
    });
    mockApi.mockResolvedValueOnce(undefined);
    await state().deleteNotification('a');
    expect(mockApi).toHaveBeenCalledWith('/simulados/notifications/a/', { method: 'DELETE' });
    expect(state().notifications.map((n) => n.id)).toEqual(['b']);
    expect(state().unreadCount).toBe(1);
  });

  it('não mexe no contador ao remover uma já lida', async () => {
    useNotificationStore.setState({
      notifications: [makeNotif('a', true), makeNotif('b')],
      unreadCount: 1,
    });
    mockApi.mockResolvedValueOnce(undefined);
    await state().deleteNotification('a');
    expect(state().unreadCount).toBe(1);
  });

  it('não mexe no contador se o id não existir', async () => {
    useNotificationStore.setState({ notifications: [makeNotif('a')], unreadCount: 1 });
    mockApi.mockResolvedValueOnce(undefined);
    await state().deleteNotification('zzz');
    expect(state().notifications).toHaveLength(1);
    expect(state().unreadCount).toBe(1);
  });
});
