import { Pressable, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';
import React from 'react';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: string;
}

export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  className,
  error,
}: SelectProps) {
  const { colors } = useColorScheme();
  const selected = options.find((o) => o.value === value);

  return (
    <View className="gap-1.5">
      {label && <Text className="text-sm font-medium text-foreground">{label}</Text>}
      <View
        className={cn(
          'border border-input rounded-lg bg-background px-3 py-2.5',
          error && 'border-destructive',
          className,
        )}
      >
        {options.map((opt) => (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            className="py-2 flex-row items-center justify-between border-b border-border last:border-b-0"
            accessibilityRole="radio"
            accessibilityState={{ selected: opt.value === value }}
          >
            <Text
              className={cn(
                'text-base',
                opt.value === value ? 'text-primary font-semibold' : 'text-foreground',
              )}
            >
              {opt.label}
            </Text>
            {opt.value === value && (
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary }} />
            )}
          </Pressable>
        ))}
        {!options.length && (
          <View className="py-2 flex-row items-center justify-between">
            <Text className="text-muted-foreground">{selected?.label ?? placeholder}</Text>
            <ChevronDown size={18} color={colors.mutedForeground} />
          </View>
        )}
      </View>
      {error && <Text className="text-xs text-destructive">{error}</Text>}
    </View>
  );
}
