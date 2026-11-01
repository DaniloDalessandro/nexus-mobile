import { View, Text, Pressable } from 'react-native';
import {
  Mail,
  Check,
  X,
  Trophy,
  Info,
  Clock,
  AlertTriangle,
  TrendingDown,
  BarChart3,
} from 'lucide-react-native';
import { AppNotification, NotificationType } from '@/types/notification';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatRelative } from '@/utils/date';
import React from 'react';

const typeConfig: Record<
  NotificationType,
  { icon: React.ElementType; colorKey: 'primary' | 'success' | 'destructive' | 'warning' }
> = {
  quiz_invite: { icon: Mail, colorKey: 'primary' },
  invite_accepted: { icon: Check, colorKey: 'success' },
  invite_declined: { icon: X, colorKey: 'destructive' },
  quiz_finished: { icon: Trophy, colorKey: 'warning' },
  quiz_status: { icon: Info, colorKey: 'primary' },
  quiz_ending_72h: { icon: Clock, colorKey: 'warning' },
  quiz_ending_24h: { icon: AlertTriangle, colorKey: 'destructive' },
  ranking_drop: { icon: TrendingDown, colorKey: 'destructive' },
  performance_agent: { icon: BarChart3, colorKey: 'primary' },
};

// brand color used by the prototype (hsl(260 100% 60%))
const BRAND_HEX = '#6b38f2';
const SUCCESS_HEX = '#16a34a';
const DESTRUCTIVE_HEX = '#ef4444';
const WARNING_HEX = '#d97706';

function resolveColor(colorKey: 'primary' | 'success' | 'destructive' | 'warning'): string {
  switch (colorKey) {
    case 'primary':
      return BRAND_HEX;
    case 'success':
      return SUCCESS_HEX;
    case 'destructive':
      return DESTRUCTIVE_HEX;
    case 'warning':
      return WARNING_HEX;
  }
}

interface Props {
  notification: AppNotification;
  onPress?: (n: AppNotification) => void;
}

export function NotificationItem({ notification, onPress }: Props) {
  const { colors } = useColorScheme();
  const config = typeConfig[notification.type] ?? typeConfig.quiz_status;
  const Icon = config.icon;
  const color = resolveColor(config.colorKey);

  return (
    <Pressable
      onPress={() => onPress?.(notification)}
      accessibilityRole="button"
      accessibilityLabel={notification.title}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          borderLeftWidth: notification.is_read ? 1 : 4,
          borderLeftColor: notification.is_read ? colors.border : color,
          borderRadius: 14,
          padding: 13,
          shadowColor: '#7a1abf',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 2,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: color + '21',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} color={color} strokeWidth={2} />
        </View>

        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Text
            style={{ fontSize: 13.5, fontWeight: '700', color: colors.foreground, lineHeight: 18 }}
            numberOfLines={2}
          >
            {notification.title}
          </Text>
          <Text
            style={{ fontSize: 12.5, color: colors.mutedForeground, lineHeight: 18 }}
            numberOfLines={3}
          >
            {notification.body}
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 2 }}>
            {formatRelative(notification.created_at)}
          </Text>
        </View>

        {!notification.is_read && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: color,
              flexShrink: 0,
              marginTop: 3,
            }}
          />
        )}
      </View>
    </Pressable>
  );
}
