import React from 'react';
import { Portal, Dialog, Button, Text } from 'react-native-paper';
import { useColorScheme } from '@/hooks/useColorScheme';

interface AppDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onDismiss: () => void;
  destructive?: boolean;
  loading?: boolean;
}

export function AppDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onDismiss,
  destructive,
  loading,
}: AppDialogProps) {
  const { colors } = useColorScheme();

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={{ borderRadius: 16, backgroundColor: colors.card }}>
        <Dialog.Title style={{ color: colors.foreground, fontWeight: '700' }}>{title}</Dialog.Title>
        <Dialog.Content>
          <Text style={{ color: colors.mutedForeground, fontSize: 14, lineHeight: 20 }}>{message}</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} textColor={colors.mutedForeground}>{cancelLabel}</Button>
          <Button
            onPress={onConfirm}
            loading={loading}
            disabled={loading}
            textColor={destructive ? colors.destructive : colors.primary}
            labelStyle={{ fontWeight: '700' }}
          >
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
