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
  BarChart,
} from 'lucide-react-native';
import { AppNotification, NotificationType } from '@/types/notification';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatRelative } from '@/utils/date';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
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
  performance_agent: { icon: BarChart, colorKey: 'primary' },
};

interface Props {
  notification: AppNotification;
  onPress?: (n: AppNotification) => void;
}

export function NotificationItem({ notification, onPress }: Props) {
  const { colors } = useColorScheme();
  const config = typeConfig[notification.type] ?? typeConfig.quiz_status;
  const Icon = config.icon;
  const color = colors[config.colorKey];

  return (
    <Pressable
      onPress={() => onPress?.(notification)}
      accessibilityRole="button"
      accessibilityLabel={notification.title}
    >
      <Card
        className={cn(
          'flex-row items-start gap-3',
          !notification.is_read && 'border-l-4',
        )}
        style={!notification.is_read ? { borderLeftColor: color } : undefined}
      >
        <View
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: `${color}22` }}
          className="items-center justify-center"
        >
          <Icon size={20} color={color} />
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-sm font-semibold text-foreground">{notification.title}</Text>
          <Text className="text-sm text-muted-foreground" numberOfLines={3}>
            {notification.body}
          </Text>
          <Text className="text-xs text-muted-foreground mt-1">
            {formatRelative(notification.created_at)}
          </Text>
        </View>
        {!notification.is_read && (
          <View
            style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }}
            className="mt-2"
          />
        )}
      </Card>
    </Pressable>
  );
}
