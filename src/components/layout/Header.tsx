import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

export function Header({ title, showBack = true, rightAction, transparent }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();

  return (
    <View
      style={{
        backgroundColor: transparent ? 'transparent' : colors.header,
        paddingTop: insets.top + 12,
        paddingBottom: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {showBack && (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          accessibilityHint="Retorna para a tela anterior"
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: `${colors.headerForeground}18`,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <ArrowLeft size={20} color={colors.headerForeground} />
        </Pressable>
      )}
      <Text
        style={{
          flex: 1,
          fontSize: 18,
          fontWeight: '700',
          color: colors.headerForeground,
        }}
        numberOfLines={1}
      >
        {title}
      </Text>
      {rightAction}
    </View>
  );
}
