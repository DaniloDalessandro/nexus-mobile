import { useState } from 'react';
import { View, Text, TextInput, ScrollView, KeyboardAvoidingView, Platform, Pressable, StatusBar, ActivityIndicator } from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Brain, LogIn } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { login } from '@/api/auth';
import { loginSchema } from '@/utils/validation';
import { toastError } from '@/components/ui/Toast';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { z } from 'zod';

type FormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { colors } = useColorScheme();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)');
    } catch (err: any) {
      toastError('Erro ao fazer login', 'Verifique suas credenciais e tente novamente');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View style={{ width: 76, height: 76, borderRadius: 20, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginBottom: 14, elevation: 8, shadowColor: '#6366f1', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12 }}>
              <Brain size={34} color="white" />
            </View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.foreground, letterSpacing: -0.5 }}>NexusAI</Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, marginTop: 4 }}>Sua plataforma de estudos inteligente</Text>
          </View>

          {/* Form */}
          <View style={{ gap: 16 }}>
            <Controller control={control} name="email"
              render={({ field: { onChange, value } }) => (
                <Input label="E-mail" placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={value} onChangeText={onChange} error={errors.email?.message} />
              )}
            />

            <Controller control={control} name="password"
              render={({ field: { onChange, value } }) => (
                <View style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>Senha</Text>
                    <Link href="/(auth)/forgot-password" asChild>
                      <Pressable hitSlop={8}>
                        <Text style={{ fontSize: 13, color: '#6366f1', fontWeight: '600' }}>Esqueceu?</Text>
                      </Pressable>
                    </Link>
                  </View>
                  <View>
                    <TextInput
                      placeholder="••••••••"
                      placeholderTextColor={colors.mutedForeground}
                      secureTextEntry={!showPassword}
                      autoComplete="password"
                      value={value}
                      onChangeText={onChange}
                      style={{ borderWidth: 1.5, borderColor: errors.password ? colors.destructive : colors.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: colors.foreground, backgroundColor: colors.background, paddingRight: 48 }}
                    />
                    <Pressable onPress={() => setShowPassword(v => !v)} style={{ position: 'absolute', right: 12, top: 10, padding: 4 }} hitSlop={8} accessibilityRole="button" accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                      {showPassword ? <EyeOff size={20} color={colors.mutedForeground} /> : <Eye size={20} color={colors.mutedForeground} />}
                    </Pressable>
                  </View>
                  {errors.password && <Text style={{ fontSize: 12, color: colors.destructive }}>{errors.password.message}</Text>}
                </View>
              )}
            />

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              style={({ pressed }) => ({
                backgroundColor: pressed ? '#059669' : '#10b981',
                borderRadius: 14,
                paddingVertical: 16,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
                marginTop: 8,
                opacity: isSubmitting ? 0.8 : 1,
                elevation: 4,
                shadowColor: '#10b981',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              })}
              accessibilityRole="button"
              accessibilityLabel="Entrar"
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <LogIn size={18} color="white" />
                  <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Entrar</Text>
                </>
              )}
            </Pressable>
          </View>

          {/* Register */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 28 }}>
            <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>Não tem conta? </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable accessibilityRole="link">
                <Text style={{ color: '#6366f1', fontWeight: '700', fontSize: 14 }}>Criar conta</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
