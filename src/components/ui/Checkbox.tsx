import { Pressable, Text, View } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';
import React from 'react';

interface CheckboxProps {
  checked: boolean;
  onChecked: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({ checked, onChecked, label, disabled, className }: CheckboxProps) {
  const { colors } = useColorScheme();
  return (
    <Pressable
      onPress={() => !disabled && onChecked(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      className={cn('flex-row items-center gap-2 py-1', disabled && 'opacity-50', className)}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: checked ? colors.primary : colors.input,
          backgroundColor: checked ? colors.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked && <Text style={{ color: colors.primaryForeground, fontSize: 14 }}>✓</Text>}
      </View>
      {label && <Text className="text-base text-foreground">{label}</Text>}
    </Pressable>
  );
}
