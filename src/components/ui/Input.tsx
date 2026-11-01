import React, { useState } from 'react';
import { TextInput, Text, View } from 'react-native';
import { cn } from '@/utils/cn';
import { useColorScheme } from '@/hooks/useColorScheme';

interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  className?: string;
}

export function Input({
  label,
  error,
  className,
  onFocus,
  onBlur,
  editable,
  ...props
}: InputProps) {
  const { colors } = useColorScheme();
  const [focused, setFocused] = useState(false);
  const isDisabled = editable === false;

  return (
    <View className="gap-1.5" style={isDisabled ? { opacity: 0.5 } : undefined}>
      {label && <Text className="text-sm font-medium text-foreground">{label}</Text>}
      <TextInput
        className={cn(
          'border rounded-lg px-3 py-3 text-base text-foreground bg-background',
          error ? 'border-destructive' : focused ? '' : 'border-input',
          className,
        )}
        style={!error && focused ? { borderColor: colors.primary } : undefined}
        placeholderTextColor={colors.mutedForeground}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        editable={editable}
        {...props}
      />
      {error && <Text className="text-xs text-destructive">{error}</Text>}
    </View>
  );
}
