import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { register } from '@/api/auth';
import { registerSchema } from '@/utils/validation';
import { toastError } from '@/components/ui/Toast';
import { useColorScheme } from '@/hooks/useColorScheme';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import type { z } from 'zod';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;

const { width: W } = Dimensions.get('window');

type FormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const headerOpacity = useSharedValue(0);
  const formY = useSharedValue(60);
  const formOpacity = useSharedValue(0);

  // Simple entrance animations
  headerOpacity.value = withTiming(1, { duration: 500 });
  formY.value = withDelay(100, withSpring(0, { damping: 22, stiffness: 120 }));
  formOpacity.value = withDelay(100, withTiming(1, { duration: 400 }));

  const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formY.value }],
  }));

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: '', last_name: '', email: '', password: '', confirm: '' },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await register({
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      toastError('Erro ao criar conta', 'Não foi possível criar a conta. Verifique os dados e tente novamente.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <Animated.View style={headerStyle}>
          <LinearGradient
            colors={GRAD_DEEP}
            start={{ x: 0.16, y: 1 }}
            end={{ x: 0.84, y: 0 }}
            style={{
              paddingTop: insets.top + 16,
              paddingHorizontal: 18,
              paddingBottom: 20,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Link href="/(auth)/login" asChild>
                <Pressable
                  style={({ pressed }) => ({
                    width: 38,
                    height: 38,
                    borderRadius: 11,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.22)',
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.7 : 1,
                  })}
                  accessibilityRole="button"
                  accessibilityLabel="Voltar"
                >
                  <ArrowLeft size={18} color="white" />
                </Pressable>
              </Link>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
                  Criar conta
                </Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 1 }}>
                  Junte-se ao NexusAI
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Form card */}
        <Animated.View
          style={[
            {
              flex: 1,
              backgroundColor: colors.card,
              borderTopLeftRadius: 34,
              borderTopRightRadius: 34,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -8 },
              shadowOpacity: 0.15,
              shadowRadius: 20,
              elevation: 20,
            },
            formStyle,
          ]}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 28,
              paddingBottom: 40,
              gap: 16,
            }}
          >
            <Text
              style={{ fontSize: 20, fontWeight: '600', color: colors.foreground, marginBottom: 4 }}
            >
              Seus dados
            </Text>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="first_name"
                  render={({ field }) => (
                    <Input
                      label="Nome"
                      placeholder="Seu nome"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.first_name?.message}
                    />
                  )}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="last_name"
                  render={({ field }) => (
                    <Input
                      label="Sobrenome"
                      placeholder="Sobrenome"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.last_name?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <Input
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

            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <Input
                  label="Senha"
                  placeholder="Mínimo 8 caracteres"
                  secureTextEntry
                  autoComplete="new-password"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirm"
              render={({ field }) => (
                <Input
                  label="Confirmar senha"
                  placeholder="Repita a senha"
                  secureTextEntry
                  autoComplete="new-password"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.confirm?.message}
                />
              )}
            />

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              style={({ pressed }) => ({
                borderRadius: 14,
                overflow: 'hidden',
                opacity: isSubmitting || pressed ? 0.82 : 1,
                marginTop: 4,
              })}
            >
              <LinearGradient
                colors={['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  paddingVertical: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 14,
                }}
              >
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                  {isSubmitting ? 'Criando conta...' : 'Criar conta'}
                </Text>
              </LinearGradient>
            </Pressable>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
              <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>
                Já tem conta?{' '}
              </Text>
              <Link href="/(auth)/login" asChild>
                <Pressable accessibilityRole="link">
                  <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>
                    Entrar
                  </Text>
                </Pressable>
              </Link>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
