import React from 'react';
import { Chip } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onClose?: () => void;
  icon?: string;
  disabled?: boolean;
}

export function AppChip({ label, selected, onPress, onClose, icon, disabled }: AppChipProps) {
  const { colors } = useColorScheme();

  return (
    <Chip
      selected={selected}
      onPress={onPress}
      onClose={onClose}
      icon={icon}
      disabled={disabled}
      style={{
        backgroundColor: selected ? `${colors.primary}18` : colors.muted,
        borderRadius: 20,
      }}
      textStyle={{
        color: selected ? colors.primary : colors.foreground,
        fontSize: 13,
        fontWeight: selected ? '600' : '400',
      }}
      selectedColor={colors.primary}
    >
      {label}
    </Chip>
  );
}
