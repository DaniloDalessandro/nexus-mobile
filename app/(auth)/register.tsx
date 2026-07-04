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
import { Brain, ArrowLeft } from 'lucide-react-native';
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
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import type { z } from 'zod';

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
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      {/* StatusBar handled globally by _layout.tsx */}

      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        pointerEvents="none"
      >
        <Svg width={W} height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
          <Circle cx={W * 0.9} cy={-30} r={180} fill="rgba(99,102,241,0.4)" />
          <Circle cx={W * 0.1} cy={120} r={130} fill="rgba(139,92,246,0.25)" />
        </Svg>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <Animated.View
          style={[
            {
              paddingTop: insets.top + 16,
              paddingHorizontal: 24,
              paddingBottom: 24,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
            },
            headerStyle,
          ]}
        >
          <Link href="/(auth)/login" asChild>
            <Pressable
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.18)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ArrowLeft size={20} color="white" />
            </Pressable>
          </Link>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '700', color: 'white' }}>
              Criar conta
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              Junte-se ao Quizzical
            </Text>
          </View>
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
                backgroundColor: pressed ? '#3730a3' : colors.primary,
                borderRadius: 14,
                paddingVertical: 16,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: isSubmitting ? 0.8 : 1,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 5 },
                shadowOpacity: 0.4,
                shadowRadius: 10,
                elevation: 8,
                marginTop: 4,
              })}
            >
              {isSubmitting ? (
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                  Criando conta...
                </Text>
              ) : (
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                  Criar conta
                </Text>
              )}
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
