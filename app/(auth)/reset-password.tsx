import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Brain } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { resetPassword } from '@/api/auth';
import { resetPasswordSchema } from '@/utils/validation';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import type { z } from 'zod';

type FormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [tokenFromUrl] = useState(params.token ?? '');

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
      <ScrollView
        contentContainerClassName="flex-1 justify-center px-6 py-12"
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
                <Input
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
              <Input
                label="Nova senha"
                placeholder="Mínimo 8 caracteres"
                secureTextEntry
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
              <Input
                label="Confirmar senha"
                placeholder="Repita a nova senha"
                secureTextEntry
                value={field.value}
                onChangeText={field.onChange}
                error={errors.password_confirm?.message}
              />
            )}
          />

          <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} size="lg">
            Redefinir senha
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
