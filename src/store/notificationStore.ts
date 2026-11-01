import { create } from 'zustand';
import { apiRequest } from '@/api/client';
import { AppNotification, NotificationsResponse } from '@/types/notification';

interface NotificationStore {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  loadNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  setNotifications: (items: AppNotification[]) => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  loadNotifications: async () => {
    set({ isLoading: true });
    try {
      const data = await apiRequest<NotificationsResponse | AppNotification[]>(
        '/simulados/notifications/',
      );
      const notifs = Array.isArray(data) ? data : (data.notifications ?? []);
      const unreadCount = Array.isArray(data)
        ? notifs.filter((n) => !n.is_read).length
        : ((data as NotificationsResponse).unread_count ?? notifs.filter((n) => !n.is_read).length);
      set({
        notifications: notifs,
        unreadCount,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  markRead: async (id) => {
    await apiRequest(`/simulados/notifications/${id}/read/`, { method: 'POST' });
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  markAllRead: async () => {
    await apiRequest('/simulados/notifications/read-all/', { method: 'POST' });
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));
  },

  deleteNotification: async (id) => {
    await apiRequest(`/simulados/notifications/${id}/`, { method: 'DELETE' });
    set((s) => {
      const target = s.notifications.find((n) => n.id === id);
      return {
        notifications: s.notifications.filter((n) => n.id !== id),
        unreadCount: target && !target.is_read ? Math.max(0, s.unreadCount - 1) : s.unreadCount,
      };
    });
  },

  setNotifications: (items) =>
    set({
      notifications: items,
      unreadCount: items.filter((n) => !n.is_read).length,
    }),
}));
