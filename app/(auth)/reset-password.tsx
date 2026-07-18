import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Brain, ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppInput, AppPasswordInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { resetPassword } from '@/api/auth';
import { resetPasswordSchema } from '@/utils/validation';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import type { z } from 'zod';

type FormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [tokenFromUrl] = useState(params.token ?? '');
  const insets = useSafeAreaInsets();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: '', password: '', password_confirm: '' },
  });

  useEffect(() => {
    if (tokenFromUrl) setValue('token', tokenFromUrl);
  }, [tokenFromUrl, setValue]);

  const onSubmit = async (data: FormData) => {
    try {
      await resetPassword(data.token, data.password, data.password_confirm);
      toastSuccess('Senha redefinida', 'Você já pode fazer login com a nova senha');
      router.replace('/(auth)/login');
    } catch (err: any) {
      toastError('Erro', 'Não foi possível redefinir a senha. O link pode ter expirado.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, alignSelf: 'flex-start', padding: 8 })}
        >
          <ArrowLeft size={22} color="#4338ca" />
        </Pressable>
      </View>
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 pb-12"
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-primary items-center justify-center mb-4">
            <Brain size={32} color="#fff" />
          </View>
          <Text className="text-2xl font-bold text-foreground">Nova senha</Text>
          <Text className="text-muted-foreground text-center mt-2">
            Defina uma nova senha para sua conta
          </Text>
        </View>

        <View className="bg-card rounded-2xl p-6 border border-border gap-4">
          {!tokenFromUrl && (
            <Controller
              control={control}
              name="token"
              render={({ field }) => (
                <AppInput
                  label="Token"
                  placeholder="Token recebido por e-mail"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.token?.message}
                />
              )}
            />
          )}
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <AppPasswordInput
                label="Nova senha"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password_confirm"
            render={({ field }) => (
              <AppPasswordInput
                label="Confirmar senha"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.password_confirm?.message}
              />
            )}
          />

          <AppButton onPress={handleSubmit(onSubmit)} loading={isSubmitting} size="lg">
            Redefinir senha
          </AppButton>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
