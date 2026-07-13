import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

export function Header({ title, showBack = true, rightAction, transparent }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();

  if (transparent) {
    return (
      <View style={{ backgroundColor: 'transparent', paddingTop: insets.top + 12, paddingBottom: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {showBack && (
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              backgroundColor: `${colors.foreground}10`,
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ChevronLeft size={22} color={colors.foreground} strokeWidth={2.5} />
          </Pressable>
        )}
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>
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
      {showBack && (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => ({
            width: 38, height: 38, borderRadius: 11,
            borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
            backgroundColor: 'rgba(255,255,255,0.12)',
            alignItems: 'center', justifyContent: 'center',
            opacity: pressed ? 0.7 : 1, flexShrink: 0,
          })}
        >
          <ChevronLeft size={22} color="#fff" strokeWidth={2.5} />
        </Pressable>
      )}
      <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }} numberOfLines={1}>
        {title}
      </Text>
      {rightAction}
    </LinearGradient>
  );
}
