import { TextInput, Text, View } from 'react-native';
import { cn } from '@/utils/cn';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';

interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  className?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  const { colors } = useColorScheme();
  return (
    <View className="gap-1.5">
      {label && <Text className="text-sm font-medium text-foreground">{label}</Text>}
      <TextInput
        className={cn(
          'border border-input rounded-lg px-3 py-3 text-base text-foreground bg-background',
          error && 'border-destructive',
          className,
        )}
        placeholderTextColor={colors.mutedForeground}
        {...props}
      />
      {error && <Text className="text-xs text-destructive">{error}</Text>}
    </View>
  );
}
