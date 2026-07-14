import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { forgotPassword } from '@/api/auth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { forgotPasswordSchema } from '@/utils/validation';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import type { z } from 'zod';

type FormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const { colors } = useColorScheme();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await forgotPassword(data.email);
      toastSuccess('E-mail enviado', 'Verifique sua caixa de entrada com as instruções');
      router.replace('/(auth)/login');
    } catch (err: any) {
      toastError('Erro', 'Não foi possível enviar o e-mail. Tente novamente.');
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
            <Mail size={32} color="#fff" />
          </View>
          <Text className="text-2xl font-bold text-foreground">Recuperar senha</Text>
          <Text className="text-muted-foreground text-center mt-2">
            Informe seu e-mail para receber instruções de recuperação
          </Text>
        </View>

        <View className="bg-card rounded-2xl p-6 border border-border gap-4">
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <AppInput
                label="E-mail"
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.email?.message}
              />
            )}
          />

          <AppButton onPress={handleSubmit(onSubmit)} loading={isSubmitting} size="lg">
            Enviar instruções
          </AppButton>
        </View>

        <Link href="/(auth)/login" asChild>
          <Pressable className="flex-row items-center justify-center mt-6 gap-1" accessibilityRole="link">
            <ArrowLeft size={18} color={colors.primary} />
            <Text className="text-primary font-semibold">Voltar para login</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
