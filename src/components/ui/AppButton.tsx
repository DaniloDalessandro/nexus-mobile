import React from 'react';
import { StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Button as PaperButton, ActivityIndicator } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

type Variant = 'primary' | 'outline' | 'ghost' | 'destructive' | 'secondary';
type Size = 'sm' | 'md' | 'lg';

interface AppButtonProps {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  icon?: string | ((props: { size: number; color: string }) => React.ReactNode); // ícone MD ou render function (ex: Lucide)
  accessibilityLabel?: string;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const HEIGHT: Record<Size, number> = { sm: 36, md: 48, lg: 56 };
const FONT_SIZE: Record<Size, number> = { sm: 13, md: 15, lg: 16 };

export function AppButton({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  onPress,
  icon,
  accessibilityLabel,
  fullWidth = true,
  style,
}: AppButtonProps) {
  const { colors } = useColorScheme();
  const isDisabled = disabled || loading;
  const height = HEIGHT[size];
  const fontSize = FONT_SIZE[size];

  const modeMap: Record<Variant, 'contained' | 'outlined' | 'text' | 'contained-tonal'> = {
    primary: 'contained',
    outline: 'outlined',
    ghost: 'text',
    destructive: 'contained',
    secondary: 'contained-tonal',
  };

  return (
    <PaperButton
      mode={modeMap[variant]}
      onPress={onPress}
      disabled={isDisabled}
      icon={loading ? undefined : icon}
      accessibilityLabel={accessibilityLabel}
      style={[styles.base, { height, borderRadius: 12 }, fullWidth && styles.fullWidth, style]}
      contentStyle={{ height, flexDirection: 'row', alignItems: 'center' }}
      labelStyle={{ fontSize, fontWeight: '700', letterSpacing: 0.1 }}
      buttonColor={
        variant === 'primary'
          ? colors.primary
          : variant === 'destructive'
            ? colors.destructive
            : undefined
      }
      textColor={
        variant === 'primary' || variant === 'destructive'
          ? '#ffffff'
          : variant === 'ghost' || variant === 'outline'
            ? colors.primary
            : undefined
      }
    >
      {loading ? (
        <ActivityIndicator size={16} color={variant === 'primary' ? '#fff' : colors.primary} />
      ) : (
        children
      )}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 12 },
  fullWidth: { width: '100%' },
});
