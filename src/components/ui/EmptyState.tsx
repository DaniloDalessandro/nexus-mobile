import { View, Text } from 'react-native';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button';
import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <View className={cn('items-center justify-center px-6 py-12 gap-3', className)}>
      {icon && <View className="mb-2 opacity-60">{icon}</View>}
      <Text className="text-lg font-semibold text-foreground text-center">{title}</Text>
      {description && (
        <Text className="text-sm text-muted-foreground text-center">{description}</Text>
      )}
      {actionLabel && onAction && (
        <Button onPress={onAction} className="mt-2" accessibilityLabel={actionLabel}>
          {actionLabel}
        </Button>
      )}
    </View>
  );
}
