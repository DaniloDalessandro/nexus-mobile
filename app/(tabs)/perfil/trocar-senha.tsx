import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { ArrowLeft, Lock } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useColorScheme } from '@/hooks/useColorScheme';
import { changePassword } from '@/api/auth';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface FormValues {
  old_password: string;
  new_password: string;
  confirm_password: string;
}

export default function TrocarSenhaScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const { control, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm<FormValues>({
    defaultValues: { old_password: '', new_password: '', confirm_password: '' },
  });

  const newPassword = watch('new_password');

  const onSubmit = async (data: FormValues) => {
    try {
      await changePassword(data.old_password, data.new_password, data.confirm_password);
      toastSuccess('Senha alterada', 'Sua senha foi atualizada com sucesso');
      router.back();
    } catch (err: any) {
      toastError('Erro', err.message ?? 'Não foi possível alterar a senha');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.card,
          paddingTop: insets.top + 12,
          paddingBottom: 14,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => ({
            position: 'absolute',
            left: 16,
            bottom: 12,
            padding: 8,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <ArrowLeft size={22} color={colors.foreground} />
        </Pressable>
        <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground }}>
          Trocar senha
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              alignItems: 'center',
              paddingVertical: 24,
              gap: 10,
            }}
          >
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
                <Input
                  label="Senha atual"
                  placeholder="Digite sua senha atual"
                  secureTextEntry
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.old_password?.message}
                  accessibilityLabel="Senha atual"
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
                <Input
                  label="Nova senha"
                  placeholder="Mínimo 6 caracteres"
                  secureTextEntry
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.new_password?.message}
                  accessibilityLabel="Nova senha"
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
                <Input
                  label="Confirmar nova senha"
                  placeholder="Repita a nova senha"
                  secureTextEntry
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.confirm_password?.message}
                  accessibilityLabel="Confirmar nova senha"
                />
              )}
            />
          </View>

          <Button
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            size="lg"
            accessibilityLabel="Salvar nova senha"
          >
            Salvar nova senha
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
