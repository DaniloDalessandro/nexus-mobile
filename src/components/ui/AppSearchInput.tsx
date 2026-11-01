import React from 'react';
import { StyleSheet } from 'react-native';
import { Searchbar } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

interface AppSearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  autoFocus?: boolean;
}

export function AppSearchInput({
  value,
  onChangeText,
  placeholder = 'Buscar...',
  onClear,
  autoFocus,
}: AppSearchInputProps) {
  const { colors } = useColorScheme();

  return (
    <Searchbar
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      autoFocus={autoFocus}
      onClearIconPress={() => {
        onChangeText('');
        onClear?.();
      }}
      style={[styles.searchbar, { backgroundColor: colors.muted }]}
      inputStyle={{ color: colors.foreground, fontSize: 15 }}
      iconColor={colors.mutedForeground}
      placeholderTextColor={colors.mutedForeground}
      elevation={0}
    />
  );
}

const styles = StyleSheet.create({
  searchbar: { borderRadius: 10, height: 46 },
});
