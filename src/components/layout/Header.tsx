import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import { BackButton } from '@/components/layout/BackButton';
import React from 'react';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
  /** Rota de fallback se não houver histórico (deep link ou replace). */
  fallbackHref?: string;
}

export function Header({
  title,
  showBack = true,
  rightAction,
  transparent,
  fallbackHref = '/(tabs)',
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();

  if (transparent) {
    return (
      <View
        style={{
          backgroundColor: 'transparent',
          paddingTop: insets.top + 12,
          paddingBottom: 14,
          paddingHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {showBack && <BackButton variant="light" fallbackHref={fallbackHref} />}
        <Text
          style={{ flex: 1, fontSize: 17, fontWeight: '700', color: colors.foreground }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {rightAction}
      </View>
    );
  }

  return (
    <LinearGradient
      colors={GRAD_DEEP}
      start={{ x: 0.16, y: 1 }}
      end={{ x: 0.84, y: 0 }}
      style={{
        paddingTop: insets.top + 12,
        paddingBottom: 14,
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {showBack && <BackButton variant="gradient" fallbackHref={fallbackHref} />}
      <Text
        style={{ flex: 1, fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}
        numberOfLines={1}
      >
        {title}
      </Text>
      {rightAction}
    </LinearGradient>
  );
}
