import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Brain, ArrowRight } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { login } from '@/api/auth';
import { loginSchema } from '@/utils/validation';
import { getApiHost } from '@/api/client';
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
import Svg, { Circle, Ellipse } from 'react-native-svg';
import type { z } from 'zod';

const { width: W } = Dimensions.get('window');

type FormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [showPassword, setShowPassword] = useState(false);

  // Animation values — set via useEffect to ensure they fire correctly on Android
  const logoScale = useSharedValue(0.7);
  const logoOpacity = useSharedValue(0);
  const titleY = useSharedValue(16);
  const titleOpacity = useSharedValue(0);
  const cardY = useSharedValue(40);
  const cardOpacity = useSharedValue(0);
  const field1Opacity = useSharedValue(0);
  const field2Opacity = useSharedValue(0);
  const btnOpacity = useSharedValue(0);
  const btnY = useSharedValue(12);

  useEffect(() => {
    // Logo bounces in
    logoOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.quad) });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 120 });

    // Title fades up
    titleOpacity.value = withDelay(180, withTiming(1, { duration: 350 }));
    titleY.value = withDelay(180, withTiming(0, { duration: 350, easing: Easing.out(Easing.quad) }));

    // Card slides up
    cardOpacity.value = withDelay(260, withTiming(1, { duration: 380 }));
    cardY.value = withDelay(260, withSpring(0, { damping: 18, stiffness: 100 }));

    // Fields stagger in
    field1Opacity.value = withDelay(420, withTiming(1, { duration: 300 }));
    field2Opacity.value = withDelay(520, withTiming(1, { duration: 300 }));

    // Button slides up
    btnOpacity.value = withDelay(620, withTiming(1, { duration: 300 }));
    btnY.value = withDelay(620, withTiming(0, { duration: 300, easing: Easing.out(Easing.quad) }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardY.value }],
  }));
  const field1Style = useAnimatedStyle(() => ({ opacity: field1Opacity.value }));
  const field2Style = useAnimatedStyle(() => ({ opacity: field2Opacity.value }));
  const btnStyle = useAnimatedStyle(() => ({
    opacity: btnOpacity.value,
    transform: [{ translateY: btnY.value }],
  }));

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

  const handleGoogleLogin = () => {
    const url = `${getApiHost()}/api/accounts/auth/google/`;
    Linking.openURL(url).catch(() =>
      toastError('Erro', 'Não foi possível abrir o Google. Tente pelo navegador.'),
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      {/* StatusBar handled globally by _layout.tsx */}

      {/* Decorative SVG background */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} pointerEvents="none">
        <Svg width={W} height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
          <Circle cx={W * 0.88} cy={-10} r={180} fill="rgba(99,102,241,0.45)" />
          <Circle cx={W * 0.05} cy={130} r={130} fill="rgba(139,92,246,0.28)" />
          <Ellipse cx={W * 0.5} cy={-40} rx={200} ry={100} fill="rgba(255,255,255,0.06)" />
        </Svg>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <View style={{ alignItems: 'center', paddingTop: insets.top + 16, paddingBottom: 32, paddingHorizontal: 24 }}>
            {/* Logo icon */}
            <Animated.View style={[logoStyle, { marginBottom: 16 }]}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: 'rgba(255,255,255,0.35)',
                }}
              >
                <Brain size={36} color="white" />
              </View>
            </Animated.View>

            {/* Title + subtitle */}
            <Animated.View style={[titleStyle, { alignItems: 'center', gap: 6 }]}>
              <Text style={{ fontSize: 28, fontWeight: '800', color: 'white', letterSpacing: -0.5 }}>
                NexusAI
              </Text>
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', textAlign: 'center' }}>
                Sua plataforma de estudos inteligente
              </Text>
            </Animated.View>
          </View>

          {/* ── Form card ── */}
          <Animated.View
            style={[
              cardStyle,
              {
                flex: 1,
                backgroundColor: colors.card,
                borderTopLeftRadius: 32,
                borderTopRightRadius: 32,
                paddingHorizontal: 24,
                paddingTop: 32,
                paddingBottom: 40,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -6 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 16,
              },
            ]}
          >
            {/* Drag handle */}
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.border,
                alignSelf: 'center',
                marginBottom: 24,
              }}
            />

            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.foreground, marginBottom: 24, letterSpacing: -0.3 }}>
              Entrar na conta
            </Text>

            {/* Email field */}
            <Animated.View style={[field1Style, { marginBottom: 16 }]}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="E-mail"
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    value={value}
                    onChangeText={onChange}
                    error={errors.email?.message}
                  />
                )}
              />
            </Animated.View>

            {/* Password field */}
            <Animated.View style={[field2Style, { marginBottom: 28 }]}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <View style={{ gap: 6 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>
                        Senha
                      </Text>
                      <Link href="/(auth)/forgot-password" asChild>
                        <Pressable hitSlop={8}>
                          <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>
                            Esqueceu a senha?
                          </Text>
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
                        style={{
                          borderWidth: 1.5,
                          borderColor: errors.password ? colors.destructive : colors.border,
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          paddingVertical: 13,
                          fontSize: 16,
                          color: colors.foreground,
                          backgroundColor: colors.background,
                          paddingRight: 50,
                        }}
                      />
                      <Pressable
                        onPress={() => setShowPassword(v => !v)}
                        style={{ position: 'absolute', right: 14, top: 12, padding: 4 }}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showPassword
                          ? <EyeOff size={20} color={colors.mutedForeground} />
                          : <Eye size={20} color={colors.mutedForeground} />}
                      </Pressable>
                    </View>
                    {errors.password && (
                      <Text style={{ fontSize: 12, color: colors.destructive }}>
                        {errors.password.message}
                      </Text>
                    )}
                  </View>
                )}
              />
            </Animated.View>

            {/* Submit button — TouchableOpacity for reliable Android rendering */}
            <Animated.View style={btnStyle}>
              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel="Entrar"
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 16,
                  height: 56,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Text style={{ color: 'white', fontWeight: '800', fontSize: 16, letterSpacing: 0.2 }}>
                      Entrar
                    </Text>
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: 'rgba(255,255,255,0.22)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ArrowRight size={16} color="white" />
                    </View>
                  </>
                )}
              </TouchableOpacity>

              {/* Google sign-in */}
              <TouchableOpacity
                onPress={handleGoogleLogin}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Entrar com Google"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  borderRadius: 16,
                  height: 52,
                  backgroundColor: colors.card,
                  marginBottom: 20,
                }}
              >
                {/* Google G badge */}
                <View style={{
                  width: 26, height: 26, borderRadius: 13,
                  backgroundColor: '#4285F4',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: 14, fontWeight: '900', color: 'white', lineHeight: 18 }}>G</Text>
                </View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                  Entrar com Google
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>ou</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>

              {/* Register link */}
              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
                <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>
                  Não tem conta?
                </Text>
                <Link href="/(auth)/register" asChild>
                  <Pressable
                    accessibilityRole="link"
                    style={({ pressed }) => ({
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                      borderRadius: 8,
                      backgroundColor: pressed ? `${colors.primary}12` : 'transparent',
                    })}
                    hitSlop={8}
                  >
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>
                      Criar conta
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
