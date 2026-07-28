import { Text, View } from 'react-native';
import { cn } from '@/utils/cn';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';

interface BadgeProps {
  children: string;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const { colors } = useColorScheme();
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-primary',
    secondary: 'bg-secondary',
    destructive: 'bg-destructive',
    outline: 'border border-border bg-transparent',
    success: '',
    warning: '',
  };
  const textVariants: Record<BadgeVariant, string> = {
    default: 'text-primary-foreground',
    secondary: 'text-secondary-foreground',
    destructive: 'text-destructive-foreground',
    outline: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
  };
  const bgOverrides: Partial<Record<BadgeVariant, object>> = {
    success: { backgroundColor: `${colors.success}20` },
    warning: { backgroundColor: `${colors.warning}20` },
  };
  return (
    <View
      className={cn('rounded-full px-2.5 py-0.5', variants[variant], className)}
      style={bgOverrides[variant]}
    >
      <Text className={cn('text-xs font-semibold', textVariants[variant])}>{children}</Text>
    </View>
  );
}
