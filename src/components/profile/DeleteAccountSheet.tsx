/**
 * DeleteAccountSheet
 * Modal de exclusão de conta em 2 etapas:
 *   1. Seleção do motivo (obrigatório) + campo livre para "Outro motivo"
 *   2. Confirmação final antes de executar a exclusão
 */
import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { AlertTriangle, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deleteAccount, DeletionReason } from '@/api/auth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AppSelect, SelectOption } from '@/components/ui/AppSelect';
import { AppInput } from '@/components/ui/AppInput';
import { toastError } from '@/components/ui/Toast';

// ─── Opções de motivo ─────────────────────────────────────────────────────────

const REASON_OPTIONS: SelectOption[] = [
  { value: 'NOT_USING', label: 'Não estou mais usando o NexusAI' },
  { value: 'NOT_SATISFIED', label: 'Não estou satisfeito com o aplicativo' },
  { value: 'PROBLEMS', label: 'Encontrei problemas ou dificuldades no aplicativo' },
  { value: 'DOES_NOT_MEET_NEEDS', label: 'O aplicativo não atende às minhas necessidades' },
  { value: 'OTHER', label: 'Outro motivo' },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  onClose: () => void;
}

// ─── Componente ───────────────────────────────────────────────────────────────

export function DeleteAccountSheet({ visible, onClose }: Props) {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<'form' | 'confirm'>('form');
  const [reason, setReason] = useState<string>('');
  const [reasonDetail, setReasonDetail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isOther = reason === 'OTHER';
  const canProceed = reason !== '' && (!isOther || reasonDetail.trim().length > 0);

  const handleClose = () => {
    if (isLoading) return;
    setStep('form');
    setReason('');
    setReasonDetail('');
    onClose();
  };

  const handleProceedToConfirm = () => {
    setStep('confirm');
  };

  const handleDelete = async () => {
    if (!canProceed || isLoading) return;
    setIsLoading(true);
    try {
      await deleteAccount(reason as DeletionReason, isOther ? reasonDetail.trim() : undefined);
      // Limpa estado e navega para login — deleteAccount já faz clearAuth()
      onClose();
      router.replace('/(auth)/login');
    } catch (err: any) {
      const message = err?.message || 'Não foi possível excluir sua conta. Tente novamente.';
      toastError('Erro ao excluir conta', message);
      setStep('form');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 16,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconBox, { backgroundColor: `${colors.destructive}18` }]}>
              <AlertTriangle size={22} color={colors.destructive} />
            </View>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {step === 'form' ? 'Excluir minha conta?' : 'Tem certeza?'}
            </Text>
            <Pressable
              onPress={handleClose}
              disabled={isLoading}
              hitSlop={8}
              style={({ pressed }) => [
                styles.closeBtn,
                { opacity: pressed || isLoading ? 0.5 : 1 },
              ]}
            >
              <X size={20} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.body}
          >
            {/* ── Etapa 1: Formulário de motivo ── */}
            {step === 'form' && (
              <>
                <Text style={[styles.description, { color: colors.mutedForeground }]}>
                  Ao excluir sua conta, seu acesso ao NexusAI será encerrado. Alguns registros
                  históricos poderão ser mantidos de forma anonimizada para preservar o histórico e
                  a integridade do sistema.
                </Text>

                <AppSelect
                  label="Por que você está excluindo sua conta? *"
                  options={REASON_OPTIONS}
                  value={reason || null}
                  onChange={setReason}
                  placeholder="Selecione um motivo"
                />

                {isOther && (
                  <AppInput
                    label="Conte-nos o motivo *"
                    value={reasonDetail}
                    onChangeText={setReasonDetail}
                    placeholder="Descreva aqui o motivo..."
                    multiline
                    numberOfLines={4}
                    maxLength={500}
                    autoCapitalize="sentences"
                    style={{ minHeight: 100 }}
                  />
                )}

                {/* Botões — etapa 1 */}
                <View style={styles.actions}>
                  <Pressable
                    onPress={handleClose}
                    style={({ pressed }) => [
                      styles.btnSecondary,
                      { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.btnSecondaryText, { color: colors.foreground }]}>
                      Cancelar
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleProceedToConfirm}
                    disabled={!canProceed}
                    style={({ pressed }) => [
                      styles.btnDestructive,
                      {
                        backgroundColor: colors.destructive,
                        opacity: !canProceed ? 0.4 : pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.btnDestructiveText}>Excluir minha conta</Text>
                  </Pressable>
                </View>
              </>
            )}

            {/* ── Etapa 2: Confirmação final ── */}
            {step === 'confirm' && (
              <>
                <Text style={[styles.description, { color: colors.mutedForeground }]}>
                  Sua conta será encerrada e você perderá o acesso ao NexusAI.{'\n\n'}
                  Alguns registros históricos poderão permanecer armazenados de forma anonimizada.
                  {'\n\n'}
                  <Text style={{ color: colors.destructive, fontWeight: '700' }}>
                    Essa ação não poderá ser desfeita.
                  </Text>
                </Text>

                {/* Botões — etapa 2 */}
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => setStep('form')}
                    disabled={isLoading}
                    style={({ pressed }) => [
                      styles.btnSecondary,
                      {
                        borderColor: colors.border,
                        opacity: isLoading ? 0.4 : pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.btnSecondaryText, { color: colors.foreground }]}>
                      Cancelar
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleDelete}
                    disabled={isLoading}
                    style={({ pressed }) => [
                      styles.btnDestructive,
                      {
                        backgroundColor: colors.destructive,
                        opacity: isLoading ? 0.7 : pressed ? 0.82 : 1,
                        gap: 8,
                      },
                    ]}
                  >
                    {isLoading && <ActivityIndicator size="small" color="white" />}
                    <Text style={styles.btnDestructiveText}>
                      {isLoading ? 'Excluindo...' : 'Excluir definitivamente'}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 20,
    gap: 20,
    paddingBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  btnSecondary: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  btnDestructive: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDestructiveText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
});
