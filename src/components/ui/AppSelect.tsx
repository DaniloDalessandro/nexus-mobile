/**
 * AppSelect — componente único de seleção/dropdown para todo o app.
 * Usa react-native-element-dropdown internamente.
 * Mesma altura, espaçamento, tipografia e borda do AppInput.
 * Suporta tema claro/escuro, busca, placeholder, estados de erro/desabilitado.
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { ThemeColors } from '@/constants/colors';

export interface SelectOption {
  label: string;
  value: string;
}

interface AppSelectProps {
  label?: string;
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  overrideColors?: ThemeColors;
}

export function AppSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  error,
  disabled,
  searchable,
  overrideColors,
}: AppSelectProps) {
  const { colors: schemeColors } = useColorScheme();
  const colors = overrideColors ?? schemeColors;
  const [focused, setFocused] = useState(false);

  const borderColor = error ? colors.destructive : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text style={[styles.label, { color: error ? colors.destructive : colors.foreground }]}>
          {label}
        </Text>
      )}
      <Dropdown
        data={options}
        labelField="label"
        valueField="value"
        value={value}
        onChange={(item) => onChange(item.value)}
        placeholder={placeholder}
        disable={disabled}
        search={searchable}
        searchPlaceholder="Buscar..."
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.dropdown,
          {
            borderColor,
            backgroundColor: disabled ? colors.muted : colors.background,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
        containerStyle={[
          styles.container,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        itemTextStyle={{ color: colors.foreground, fontSize: 15 }}
        selectedTextStyle={{ color: colors.foreground, fontSize: 15 }}
        placeholderStyle={{ color: colors.mutedForeground, fontSize: 15 }}
        inputSearchStyle={[
          styles.searchInput,
          { color: colors.foreground, borderColor: colors.border },
        ]}
        activeColor={`${colors.primary}18`}
        iconColor={colors.mutedForeground}
        iconStyle={styles.icon}
      />
      {error && <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 14, fontWeight: '500' },
  dropdown: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  container: {
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden',
  },
  searchInput: {
    height: 42,
    fontSize: 15,
    borderRadius: 6,
  },
  icon: { width: 20, height: 20 },
  errorText: { fontSize: 12 },
});
