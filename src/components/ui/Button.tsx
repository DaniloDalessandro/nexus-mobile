import { Pressable, Text, ActivityIndicator, ViewStyle } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';
import React from 'react';

type ButtonVariant = 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  className?: string;
  textClassName?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function Button({
  children,
  variant = 'default',
  size = 'md',
  loading,
  disabled,
  onPress,
  className,
  textClassName,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { colors, isDark } = useColorScheme();
  const isDisabled = disabled || loading;

  const baseStyles = 'flex-row items-center justify-center rounded-lg';
  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-3.5',
  };
  const variantStyles: Record<ButtonVariant, string> = {
    default: 'bg-primary',
    outline: 'border border-border bg-transparent',
    ghost: 'bg-transparent',
    destructive: 'bg-destructive',
    secondary: 'bg-secondary',
  };

  const isClear = variant === 'outline' || variant === 'ghost';
  const indicatorColor = isClear ? colors.foreground : colors.primaryForeground;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!isDisabled }}
      style={({ pressed }) => [{ opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1 }, style]}
      className={cn(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
    >
      {loading && (
        <ActivityIndicator size="small" color={indicatorColor} className="mr-2" />
      )}
      {typeof children === 'string' ? (
        <Text
          className={cn(
            'font-semibold',
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base',
            isClear ? 'text-foreground' : 'text-primary-foreground',
            textClassName,
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}
