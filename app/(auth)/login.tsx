import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {
  GoogleSignin,
  isSuccessResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Brain } from 'lucide-react-native';
import { AppInput, AppPasswordInput } from '@/components/ui/AppInput';
import { login, googleLogin } from '@/api/auth';
import { loginSchema } from '@/utils/validation';
import { toastError } from '@/components/ui/Toast';
import { Colors } from '@/constants/colors';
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

GoogleSignin.configure({
  // Client OAuth do tipo Web (mesmo projeto GCP do client Android) — usado como audience do token
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  scopes: ['openid', 'email', 'profile'],
});

const { width: W } = Dimensions.get('window');

type FormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();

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
    titleY.value = withDelay(
      180,
      withTiming(0, { duration: 350, easing: Easing.out(Easing.quad) }),
    );

    // Card slides up
    cardOpacity.value = withDelay(260, withTiming(1, { duration: 380 }));
    cardY.value = withDelay(260, withSpring(0, { damping: 18, stiffness: 100 }));

    // Fields stagger in
    field1Opacity.value = withDelay(420, withTiming(1, { duration: 300 }));
    field2Opacity.value = withDelay(520, withTiming(1, { duration: 300 }));

    // Button slides up
    btnOpacity.value = withDelay(620, withTiming(1, { duration: 300 }));
    btnY.value = withDelay(620, withTiming(0, { duration: 300, easing: Easing.out(Easing.quad) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (!process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID) {
      toastError('Indisponível', 'Login com Google não está configurado.');
      return;
    }
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response)) return; // usuário cancelou
      setIsGoogleLoading(true);
      const { accessToken } = await GoogleSignin.getTokens();
      await googleLogin(accessToken);
      router.replace('/(tabs)');
    } catch (e: any) {
      if (isErrorWithCode(e) && e.code === statusCodes.IN_PROGRESS) return;
      if (isErrorWithCode(e) && e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        toastError('Erro', 'Google Play Services indisponível neste dispositivo.');
        return;
      }
      toastError('Erro', e?.message || 'Falha no login com Google');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: __DEV__ ? 'admin@admin.com' : '', password: __DEV__ ? 'admin123' : '' },
  });

  const onSubmit = async (data: FormData) => {
    console.log('onSubmit called:', data.email);
    try {
      await login(data.email, data.password);
      console.log('login success');
      router.replace('/(tabs)');
    } catch (e: any) {
      const msg = e?.message || JSON.stringify(e) || 'unknown';
      console.log('login error:', msg);
      toastError('Erro ao fazer login', msg);
    }
  };

  // DEV: auto-submit
  useEffect(() => {
    if (!__DEV__) return;
    const t = setTimeout(async () => {
      const result = await handleSubmit(onSubmit)();
      console.log('handleSubmit result:', result);
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      {/* StatusBar handled globally by _layout.tsx */}

      {/* Decorative SVG background */}
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        pointerEvents="none"
      >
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
          <View
            style={{
              alignItems: 'center',
              paddingTop: insets.top + 16,
              paddingBottom: 32,
              paddingHorizontal: 24,
            }}
          >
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
              <Text
                style={{ fontSize: 28, fontWeight: '800', color: 'white', letterSpacing: -0.5 }}
              >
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

            <Text
              style={{
                fontSize: 22,
                fontWeight: '800',
                color: colors.foreground,
                marginBottom: 24,
                letterSpacing: -0.3,
              }}
            >
              Entrar na conta
            </Text>

            {/* Email field */}
            <Animated.View style={[field1Style, { marginBottom: 12 }]}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <AppInput
                    label="E-mail"
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    value={value}
                    onChangeText={onChange}
                    error={errors.email?.message}
                    overrideColors={colors}
                  />
                )}
              />
            </Animated.View>

            {/* Password field */}
            <Animated.View style={[field2Style, { marginBottom: 6 }]}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <AppPasswordInput
                    label="Senha"
                    value={value}
                    onChangeText={onChange}
                    error={errors.password?.message}
                    overrideColors={colors}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit(onSubmit)}
                  />
                )}
              />
            </Animated.View>

            {/* Esqueceu a senha */}
            <Link href="/(auth)/forgot-password" asChild>
              <Pressable hitSlop={8} style={{ alignSelf: 'flex-end', marginBottom: 28 }}>
                <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>
                  Esqueceu a senha?
                </Text>
              </Pressable>
            </Link>

            <Animated.View style={[btnStyle, { gap: 12 }]}>
              {/* Entrar — sem seta */}
              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel="Entrar"
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  height: 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Entrar</Text>
                )}
              </TouchableOpacity>

              {/* Google */}
              <TouchableOpacity
                onPress={handleGoogleLogin}
                disabled={isGoogleLoading || isSubmitting}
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
                  borderRadius: 12,
                  height: 52,
                  backgroundColor: colors.card,
                  opacity: isGoogleLoading ? 0.6 : 1,
                }}
              >
                {isGoogleLoading ? (
                  <ActivityIndicator color={colors.primary} size="small" />
                ) : (
                  <>
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        backgroundColor: '#4285F4',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text
                        style={{ fontSize: 14, fontWeight: '900', color: 'white', lineHeight: 18 }}
                      >
                        G
                      </Text>
                    </View>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                      Entrar com Google
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>ou</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>

              {/* Criar conta */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>Não tem conta?</Text>
                <Link href="/(auth)/select-plan" asChild>
                  <Pressable
                    accessibilityRole="link"
                    hitSlop={8}
                    style={({ pressed }) => ({
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                      borderRadius: 8,
                      backgroundColor: pressed ? `${colors.primary}12` : 'transparent',
                    })}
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
