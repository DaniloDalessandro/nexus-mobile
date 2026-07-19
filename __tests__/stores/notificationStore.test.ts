/**
 * Testes do notificationStore (Zustand)
 * Acessa o store diretamente via getState/setState.
 */
import { useNotificationStore } from '@/store/notificationStore';
import type { AppNotification } from '@/types/notification';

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

beforeEach(() => {
  useNotificationStore.setState({ notifications: [], unreadCount: 0, isLoading: false });
});

describe('notificationStore — estado inicial', () => {
  it('unreadCount começa em 0', () => {
    expect(useNotificationStore.getState().unreadCount).toBe(0);
  });

  it('notifications começa vazio', () => {
    expect(useNotificationStore.getState().notifications).toEqual([]);
  });

  it('isLoading começa false', () => {
    expect(useNotificationStore.getState().isLoading).toBe(false);
  });
});

describe('notificationStore — setNotifications', () => {
  it('define a lista de notificações', () => {
    const items = [makeNotif('n1'), makeNotif('n2')];
    useNotificationStore.getState().setNotifications(items);
    expect(useNotificationStore.getState().notifications).toHaveLength(2);
  });

  it('substitui a lista anterior', () => {
    useNotificationStore.getState().setNotifications([makeNotif('n1'), makeNotif('n2')]);
    useNotificationStore.getState().setNotifications([makeNotif('n3')]);
    const { notifications } = useNotificationStore.getState();
    expect(notifications).toHaveLength(1);
    expect(notifications[0].id).toBe('n3');
  });

  it('persiste dados da notificação', () => {
    const notif = makeNotif('n1', false);
    useNotificationStore.getState().setNotifications([notif]);
    const stored = useNotificationStore.getState().notifications[0];
    expect(stored.id).toBe('n1');
    expect(stored.title).toBe('Notificação n1');
    expect(stored.is_read).toBe(false);
  });
});

describe('notificationStore — atualização de estado via setState', () => {
  it('pode marcar notificação como lida via setState direto', () => {
    useNotificationStore
      .getState()
      .setNotifications([makeNotif('n1', false), makeNotif('n2', false)]);
    useNotificationStore.setState({ unreadCount: 2 });

    // Simula o efeito de markRead no estado
    useNotificationStore.setState((s) => ({
      notifications: s.notifications.map((n) => (n.id === 'n1' ? { ...n, is_read: true } : n)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));

    const { notifications, unreadCount } = useNotificationStore.getState();
    expect(notifications.find((n) => n.id === 'n1')?.is_read).toBe(true);
    expect(notifications.find((n) => n.id === 'n2')?.is_read).toBe(false);
    expect(unreadCount).toBe(1);
  });

  it('unreadCount não vai abaixo de 0', () => {
    useNotificationStore.setState({ unreadCount: 0 });
    useNotificationStore.setState((s) => ({
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
    expect(useNotificationStore.getState().unreadCount).toBe(0);
  });

  it('pode marcar todas como lidas', () => {
    useNotificationStore
      .getState()
      .setNotifications([makeNotif('n1', false), makeNotif('n2', false), makeNotif('n3', true)]);
    useNotificationStore.setState({
      notifications: useNotificationStore
        .getState()
        .notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    });

    const { notifications, unreadCount } = useNotificationStore.getState();
    expect(notifications.every((n) => n.is_read)).toBe(true);
    expect(unreadCount).toBe(0);
  });
});
