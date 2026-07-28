import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { apiRequest } from '@/api/client';

// Configurar o comportamento das notificações em foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Mapeia tipo de notificação → rota
function resolveRoute(notification: Notifications.Notification): string | null {
  const data = notification.request.content.data as Record<string, any>;
  const type = data?.type as string | undefined;
  const quizId = data?.quiz_id as string | undefined;

  switch (type) {
    case 'quiz_invite':
    case 'quiz_ending_72h':
    case 'quiz_status':
      return quizId ? `/simulados/${quizId}/informacoes` : null;
    case 'quiz_ending_24h':
      return quizId ? `/simulados/${quizId}/participar` : null;
    case 'quiz_finished':
    case 'ranking_drop':
      return quizId ? `/simulados/${quizId}/ranking` : null;
    case 'performance_agent':
      return quizId ? `/simulados/${quizId}/feedback` : null;
    default:
      return null;
  }
}

async function registerPushToken(token: string) {
  try {
    await apiRequest('/accounts/profile/', {
      method: 'PATCH',
      body: JSON.stringify({ push_token: token }),
    });
  } catch {
    // Silently fail — push token não é crítico
  }
}

export function usePushNotifications() {
  const { user } = useAuthStore();
  const responseListener = useRef<Notifications.Subscription | undefined>(undefined);
  const receivedListener = useRef<Notifications.Subscription | undefined>(undefined);

  useEffect(() => {
    if (!user) return;

    // Solicitar permissão e registrar token
    (async () => {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') return;

      const tokenData = await Notifications.getExpoPushTokenAsync().catch(() => null);
      if (tokenData?.data) {
        await registerPushToken(tokenData.data);
      }
    })();

    // Handler: notificação recebida enquanto app está em foreground (apenas mostra o banner)
    receivedListener.current = Notifications.addNotificationReceivedListener(() => {
      // O setNotificationHandler já cuida de exibir o banner
    });

    // Handler: usuário tocou na notificação
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = resolveRoute(response.notification);
      if (route) {
        router.push(route as any);
      }
    });

    return () => {
      receivedListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [user]);
}
