import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { Lock } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { goBackSafe } from '@/components/layout/BackButton';
import { AppPasswordInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { useColorScheme } from '@/hooks/useColorScheme';
import { changePassword } from '@/api/auth';
import { toastSuccess, toastError } from '@/components/ui/Toast';

interface FormValues {
  old_password: string;
  new_password: string;
  confirm_password: string;
}

export default function TrocarSenhaScreen() {
  const { colors } = useColorScheme();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { old_password: '', new_password: '', confirm_password: '' },
  });

  const newPassword = useWatch({ control, name: 'new_password' });

  const onSubmit = async (data: FormValues) => {
    try {
      await changePassword(data.old_password, data.new_password, data.confirm_password);
      toastSuccess('Senha alterada', 'Sua senha foi atualizada com sucesso');
      goBackSafe('/(tabs)/perfil');
    } catch (err: any) {
      toastError('Erro', err.message ?? 'Não foi possível alterar a senha');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="Trocar senha" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ alignItems: 'center', paddingVertical: 24, gap: 10 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                backgroundColor: `${colors.primary}15`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={28} color={colors.primary} />
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
              Alterar senha
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center' }}>
              Insira sua senha atual e escolha uma nova senha
            </Text>
          </View>

          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 14,
            }}
          >
            <Controller
              control={control}
              name="old_password"
              rules={{ required: 'Senha atual obrigatória' }}
              render={({ field }) => (
                <AppPasswordInput
                  label="Senha atual"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.old_password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="new_password"
              rules={{
                required: 'Nova senha obrigatória',
                minLength: { value: 6, message: 'Mínimo 6 caracteres' },
              }}
              render={({ field }) => (
                <AppPasswordInput
                  label="Nova senha"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.new_password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirm_password"
              rules={{
                required: 'Confirmação obrigatória',
                validate: (v) => v === newPassword || 'As senhas não coincidem',
              }}
              render={({ field }) => (
                <AppPasswordInput
                  label="Confirmar nova senha"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.confirm_password?.message}
                />
              )}
            />
          </View>

          <AppButton
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            size="lg"
            accessibilityLabel="Salvar nova senha"
          >
            Salvar nova senha
          </AppButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
