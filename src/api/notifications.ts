import { apiRequest } from './client';
import { AppNotification, NotificationsResponse } from '@/types/notification';

export const NotificationsAPI = {
  list: () => apiRequest<NotificationsResponse | AppNotification[]>('/simulados/notifications/'),
  markRead: (id: string) =>
    apiRequest<void>(`/simulados/notifications/${id}/read/`, { method: 'POST' }),
  markAllRead: () => apiRequest<void>('/simulados/notifications/read-all/', { method: 'POST' }),
  delete: (id: string) =>
    apiRequest<void>(`/simulados/notifications/${id}/`, { method: 'DELETE' }),
};
