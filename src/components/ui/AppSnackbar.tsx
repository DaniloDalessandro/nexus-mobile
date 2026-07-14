import React from 'react';
import { StyleSheet } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

type SnackbarType = 'success' | 'error' | 'info' | 'warning';

interface AppSnackbarProps {
  visible: boolean;
  message: string;
  type?: SnackbarType;
  duration?: number;
  onDismiss: () => void;
  action?: { label: string; onPress: () => void };
}

const BG: Record<SnackbarType, string> = {
  success: '#16a34a',
  error: '#dc2626',
  warning: '#d97706',
  info: '#2563eb',
};

export function AppSnackbar({
  visible,
  message,
  type = 'info',
  duration = 3000,
  onDismiss,
  action,
}: AppSnackbarProps) {
  return (
    <Snackbar
      visible={visible}
      onDismiss={onDismiss}
      duration={duration}
      action={action}
      style={[styles.snackbar, { backgroundColor: BG[type] }]}
      theme={{ colors: { inversePrimary: '#ffffff' } }}
    >
      {message}
    </Snackbar>
  );
}

const styles = StyleSheet.create({
  snackbar: { borderRadius: 12, marginBottom: 8 },
});
