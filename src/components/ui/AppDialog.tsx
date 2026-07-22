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
  onDismiss?: () => void;
  destructive?: boolean;
  loading?: boolean;
}

export function AppDialog({
  visible,
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel,
  onConfirm,
  onDismiss,
  destructive,
  loading,
}: AppDialogProps) {
  const { colors } = useColorScheme();
  const dismiss = onDismiss ?? onConfirm;

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={dismiss}
        style={{ borderRadius: 16, backgroundColor: colors.card }}
      >
        <Dialog.Title style={{ color: colors.foreground, fontWeight: '700' }}>{title}</Dialog.Title>
        <Dialog.Content>
          <Text style={{ color: colors.mutedForeground, fontSize: 14, lineHeight: 20 }}>
            {message}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          {cancelLabel ? (
            <Button onPress={dismiss} textColor={colors.mutedForeground}>
              {cancelLabel}
            </Button>
          ) : null}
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
