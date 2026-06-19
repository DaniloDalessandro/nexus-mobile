import { Text, View } from 'react-native';
import { cn } from '@/utils/cn';
import React from 'react';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';

interface BadgeProps {
  children: string;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-primary',
    secondary: 'bg-secondary',
    destructive: 'bg-destructive',
    outline: 'border border-border bg-transparent',
    success: 'bg-success/20',
    warning: 'bg-warning/20',
  };
  const textVariants: Record<BadgeVariant, string> = {
    default: 'text-primary-foreground',
    secondary: 'text-secondary-foreground',
    destructive: 'text-destructive-foreground',
    outline: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
  };
  return (
    <View className={cn('rounded-full px-2.5 py-0.5', variants[variant], className)}>
      <Text className={cn('text-xs font-semibold', textVariants[variant])}>{children}</Text>
    </View>
  );
}
