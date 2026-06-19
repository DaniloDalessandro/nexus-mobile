import { useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';

export function useNotifications() {
  const store = useNotificationStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (user) {
      store.loadNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return store;
}
