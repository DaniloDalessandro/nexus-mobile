import { View, Text, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Swipeable } from 'react-native-gesture-handler';
import { CheckCheck, Bell, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotificationStore } from '@/store/notificationStore';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { NotificationSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AppNotification, NotificationType } from '@/types/notification';
import { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'all' | 'invites' | 'notices';

const INVITE_TYPES: NotificationType[] = ['quiz_invite', 'invite_accepted', 'invite_declined'];
const NOTICE_TYPES: NotificationType[] = [
  'quiz_finished',
  'quiz_status',
  'quiz_ending_72h',
  'quiz_ending_24h',
  'ranking_drop',
  'performance_agent',
];

// gradient-brand-deep (header): 160deg purple → pink
const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

export default function NotificacoesScreen() {
  const { notifications, isLoading, loadNotifications, markAllRead, markRead, deleteNotification } =
    useNotificationStore();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const swipeableRefs = useRef<Record<string, Swipeable | null>>({});
  const [filter, setFilter] = useState<Filter>('all');

  const inviteCount = notifications.filter((n) => INVITE_TYPES.includes(n.type)).length;
  const noticeCount = notifications.filter((n) => NOTICE_TYPES.includes(n.type)).length;

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: notifications.length },
    { key: 'invites', label: 'Convites', count: inviteCount },
    { key: 'notices', label: 'Avisos', count: noticeCount },
  ];

  const filtered = notifications.filter((n) => {
    if (filter === 'invites') return INVITE_TYPES.includes(n.type);
    if (filter === 'notices') return NOTICE_TYPES.includes(n.type);
    return true;
  });

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handlePress = (n: AppNotification) => {
    if (!n.is_read) markRead(n.id);
    if (n.link && n.link.startsWith('/')) {
      router.push(n.link as any);
    } else if (n.invite_quiz_id) {
      router.push(`/simulados/${n.invite_quiz_id}/informacoes`);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const hasUnread = unreadCount > 0;

  const renderRightActions = (_progress: any, _drag: any) => (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.destructive,
        borderRadius: 14,
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingRight: 22,
        marginVertical: 0,
      }}
    >
      <Trash2 size={20} color="#fff" strokeWidth={2} />
    </View>
  );

  if (isLoading && notifications.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <NotificationSkeleton />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header com gradiente deep */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 18,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}
              numberOfLines={1}
            >
              Notificações
            </Text>
            {hasUnread && (
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
                {unreadCount} não {unreadCount === 1 ? 'lida' : 'lidas'}
              </Text>
            )}
          </View>
          {hasUnread && (
            <Pressable
              onPress={markAllRead}
              accessibilityRole="button"
              accessibilityLabel="Marcar todas como lidas"
              style={({ pressed }) => ({
                backgroundColor: 'rgba(255,255,255,0.18)',
                borderRadius: 20,
                padding: 9,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <CheckCheck size={18} color="#fff" strokeWidth={2.2} />
            </Pressable>
          )}
        </View>
      </LinearGradient>

      {/* Filter bar */}
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: active ? '#6b38f2' : colors.muted,
                borderWidth: 1,
                borderColor: active ? '#6b38f2' : colors.border,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: active ? '#fff' : colors.foreground,
                }}
              >
                {f.label}
              </Text>
              {f.count > 0 && (
                <View
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.25)' : colors.border,
                    borderRadius: 10,
                    minWidth: 18,
                    height: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color: active ? '#fff' : colors.foreground,
                    }}
                  >
                    {f.count}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
            gap: 14,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: colors.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={40} color={colors.mutedForeground} strokeWidth={1.8} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
              Sem notificações
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.mutedForeground,
                marginTop: 6,
                lineHeight: 20,
                textAlign: 'center',
              }}
            >
              Você está em dia! Novos avisos aparecerão aqui.
            </Text>
          </View>
        </View>
      ) : (
        <FlashList
          data={filtered}
          keyExtractor={(item: AppNotification) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }: { item: AppNotification }) => (
            <Swipeable
              ref={(ref) => {
                swipeableRefs.current[item.id] = ref;
              }}
              renderRightActions={renderRightActions}
              rightThreshold={60}
              overshootRight={false}
              onSwipeableOpen={() => {
                deleteNotification(item.id);
              }}
            >
              <NotificationItem notification={item} onPress={handlePress} />
            </Swipeable>
          )}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 12 }}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadNotifications}
              colors={['#6b38f2']}
              tintColor="#6b38f2"
            />
          }
        />
      )}
    </View>
  );
}
