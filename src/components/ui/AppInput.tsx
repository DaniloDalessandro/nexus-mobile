import React, { useState } from 'react';
import { View, StyleSheet, TextInputProps } from 'react-native';
import { TextInput, HelperText } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { ThemeColors } from '@/constants/colors';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  right?: React.ReactNode;
  /** Override the color scheme (e.g. pass Colors.light on auth screens to
   *  prevent dark-mode inputs when the screen forces a light layout). */
  overrideColors?: ThemeColors;
}

export function AppInput({
  label,
  error,
  hint,
  style,
  right,
  overrideColors,
  secureTextEntry,
  value,
  onChangeText,
  onFocus,
  onBlur,
  placeholder,
  keyboardType,
  autoCapitalize,
  autoComplete,
  returnKeyType,
  onSubmitEditing,
  editable,
  maxLength,
  multiline,
  numberOfLines,
  ...rest
}: AppInputProps) {
  const { colors: schemeColors } = useColorScheme();
  const colors = overrideColors ?? schemeColors;

  return (
    <View style={styles.wrapper}>
      <TextInput
        label={label}
        mode="outlined"
        error={!!error}
        outlineStyle={styles.outline}
        style={[styles.input, { backgroundColor: colors.background }, style as any]}
        outlineColor={colors.border}
        activeOutlineColor={colors.primary}
        textColor={colors.foreground}
        placeholderTextColor={colors.mutedForeground}
        right={right}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText as any}
        onFocus={onFocus as any}
        onBlur={onBlur as any}
        placeholder={placeholder}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete as any}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        editable={editable}
        maxLength={maxLength}
        multiline={multiline}
        numberOfLines={numberOfLines}
      />
      {(error || hint) && (
        <HelperText type={error ? 'error' : 'info'} visible>
          {error ?? hint}
        </HelperText>
      )}
    </View>
  );
}

export function AppPasswordInput({
  label = 'Senha',
  ...props
}: Omit<AppInputProps, 'right' | 'secureTextEntry'>) {
  const [visible, setVisible] = useState(false);
  return (
    <AppInput
      label={label}
      secureTextEntry={!visible}
      right={
        <TextInput.Icon icon={visible ? 'eye-off' : 'eye'} onPress={() => setVisible((v) => !v)} />
      }
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 0 },
  input: { fontSize: 15 },
  outline: { borderRadius: 8 },
});
