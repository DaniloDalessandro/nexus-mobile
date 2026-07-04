import { View, Text, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { CheckCheck, Bell, Trash2 } from 'lucide-react-native';
import { useNotificationStore } from '@/store/notificationStore';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { EmptyState } from '@/components/ui/EmptyState';
import { NotificationSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AppNotification } from '@/types/notification';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NotificacoesScreen() {
  const {
    notifications,
    isLoading,
    loadNotifications,
    markAllRead,
    markRead,
    deleteNotification,
  } = useNotificationStore();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handlePress = (n: AppNotification) => {
    if (!n.is_read) markRead(n.id);
    if (n.link) {
      router.push(n.link as any);
    } else if (n.invite_quiz_id) {
      router.push(`/simulados/${n.invite_quiz_id}/informacoes`);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (isLoading && notifications.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <NotificationSkeleton />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.primary,
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: 'white' }}>
              Notificações
            </Text>
            {unreadCount > 0 && (
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
                {unreadCount} não {unreadCount === 1 ? 'lida' : 'lidas'}
              </Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {unreadCount > 0 && (
              <Pressable
                onPress={markAllRead}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  borderRadius: 20,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  opacity: pressed ? 0.8 : 1,
                })}
                accessibilityRole="button"
                accessibilityLabel="Marcar todas como lidas"
              >
                <CheckCheck size={15} color="white" />
                <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
                  Marcar todas
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={48} color={colors.mutedForeground} />}
          title="Sem notificações"
          description="Você está em dia! Novos avisos aparecerão aqui."
        />
      ) : (
        <FlashList
          data={notifications}
          keyExtractor={(item: AppNotification) => item.id}
          renderItem={({ item }: { item: AppNotification }) => (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingRight: 8,
              }}
            >
              <View style={{ flex: 1 }}>
                <NotificationItem notification={item} onPress={handlePress} />
              </View>
              <Pressable
                onPress={() => deleteNotification(item.id)}
                accessibilityRole="button"
                accessibilityLabel="Excluir notificação"
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: `${colors.destructive}12`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.7 : 1,
                  marginLeft: 4,
                })}
              >
                <Trash2 size={16} color={colors.destructive} />
              </Pressable>
            </View>
          )}
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadNotifications}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}
