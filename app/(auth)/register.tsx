'use client';
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  User,
  GraduationCap,
  Award,
  Globe,
  ShieldCheck,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppSelect } from '@/components/ui/AppSelect';
import { Switch } from '@/components/ui/Switch';
import { register } from '@/api/auth';
import { registerSchema } from '@/utils/validation';
import { toastError } from '@/components/ui/Toast';
import { Colors } from '@/constants/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import type { z } from 'zod';

const GRAD_DEEP = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;
const GRAD_BRAND = ['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)'] as const;

type FormData = z.infer<typeof registerSchema>;

/* ── Constants ─────────────────────────────────────────────────────────────── */

const EDUCATION_LEVELS = [
  { value: 'fund_incompleto', label: 'Ensino Fundamental Incompleto' },
  { value: 'fund_completo', label: 'Ensino Fundamental Completo' },
  { value: 'medio_incompleto', label: 'Ensino Médio Incompleto' },
  { value: 'medio_completo', label: 'Ensino Médio Completo' },
  { value: 'medio_tecnico', label: 'Ensino Médio Técnico' },
  { value: 'profissionalizante', label: 'Curso Profissionalizante' },
  { value: 'tecnologo', label: 'Tecnólogo' },
  { value: 'graduacao_bach', label: 'Graduação (Bacharelado)' },
  { value: 'graduacao_lic', label: 'Graduação (Licenciatura)' },
  { value: 'segunda_graduacao', label: 'Segunda Graduação' },
  { value: 'mba', label: 'MBA' },
  { value: 'especializacao', label: 'Pós-Graduação (Especialização)' },
  { value: 'residencia', label: 'Residência' },
  { value: 'mestrado', label: 'Mestrado' },
  { value: 'doutorado', label: 'Doutorado' },
  { value: 'pos_doutorado', label: 'Pós-Doutorado' },
];

const POPULAR_LANGUAGES = [
  'Inglês',
  'Espanhol',
  'Francês',
  'Alemão',
  'Italiano',
  'Mandarim',
  'Japonês',
  'Português',
  'Russo',
  'Árabe',
].map((l) => ({ label: l, value: l }));

const RACA_OPTIONS = [
  { label: 'Não informado', value: 'nao_informado' },
  { label: 'Branco', value: 'branco' },
  { label: 'Preto', value: 'preto' },
  { label: 'Pardo', value: 'pardo' },
  { label: 'Amarelo', value: 'amarelo' },
  { label: 'Indígena', value: 'indigena' },
];

const STEPS = [
  { label: 'Identificação', icon: User },
  { label: 'Formação', icon: GraduationCap },
  { label: 'Certificações', icon: Award },
  { label: 'Perfil', icon: ShieldCheck },
];

/* ── Masks ──────────────────────────────────────────────────────────────────── */
function maskCPF(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}
function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  return d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
}
function maskDate(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2');
}
function parseDateToISO(v: string): string | undefined {
  const parts = v.split('/');
  if (parts.length === 3 && parts[2].length === 4) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return undefined;
}

/* ── State fallback ─────────────────────────────────────────────────────────── */
const STATES_FALLBACK = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
].map((s) => ({ label: s, value: s }));

/* ── Plan display helpers ─────────────────────────────────────────────────── */
const PLAN_LABELS: Record<string, string> = {
  free: 'Grátis',
  monthly: 'Mensal — R$ 29,90/mês',
  quarterly: 'Trimestral — R$ 79,90/trim.',
  yearly: 'Anual — R$ 299,90/ano',
};

/* ── Main ───────────────────────────────────────────────────────────────────── */
export default function RegisterScreen() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const { plan: planParam } = useLocalSearchParams<{ plan?: string }>();
  const selectedPlan = planParam || 'free';

  // Animations
  const headerOpacity = useSharedValue(0);
  const formY = useSharedValue(40);
  const formOpacity = useSharedValue(0);
  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 400 });
    formY.value = withDelay(80, withSpring(0, { damping: 22, stiffness: 120 }));
    formOpacity.value = withDelay(80, withTiming(1, { duration: 350 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formY.value }],
  }));

  // React Hook Form (Step 1 fields)
  const {
    control,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirm: '',
      cpf: '',
      phone: '',
      birth_date: '',
      state: '',
      city: '',
      education_level: '',
      raca_cor: '',
      is_mesario: false,
      is_jurado: false,
      is_military: false,
      pcd: false,
    },
  });

  // IBGE location
  const [statesOptions, setStatesOptions] = useState(STATES_FALLBACK);
  const [citiesOptions, setCitiesOptions] = useState<{ label: string; value: string }[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const selectedState = watch('state');

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
      .then((r) => r.json())
      .then((data: { sigla: string; nome: string }[]) =>
        setStatesOptions(data.map((s) => ({ label: `${s.sigla} — ${s.nome}`, value: s.sigla }))),
      )
      .catch(() => setStatesOptions(STATES_FALLBACK));
  }, []);
  useEffect(() => {
    if (!selectedState) {
      setCitiesOptions([]);
      return;
    }
    setValue('city', '');
    setLoadingCities(true);
    fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedState}/municipios?orderBy=nome`,
    )
      .then((r) => r.json())
      .then((data: { nome: string }[]) =>
        setCitiesOptions(data.map((c) => ({ label: c.nome, value: c.nome }))),
      )
      .catch(() => setCitiesOptions([]))
      .finally(() => setLoadingCities(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState]);

  // Shared helper
  const uid = () => Math.random().toString(36).slice(2);

  // Step 2 — Formação Acadêmica
  type FormationEntry = { id: string; level: string; course_name: string };
  const [formations, setFormations] = useState<FormationEntry[]>([]);

  const addFormation = () =>
    setFormations((p) => [
      ...p,
      { id: uid(), level: watch('education_level') || '', course_name: '' }, // eslint-disable-line react-hooks/incompatible-library
    ]);
  const removeFormation = (id: string) => setFormations((p) => p.filter((f) => f.id !== id));
  const updateFormation = (id: string, field: 'level' | 'course_name', value: string) =>
    setFormations((p) => p.map((f) => (f.id === id ? { ...f, [field]: value } : f)));

  // Step 3 — Certificações & Idiomas
  type CertEntry = { id: string; name: string };
  type LangEntry = { id: string; language: string };
  const [certs, setCerts] = useState<CertEntry[]>([]);
  const [langs, setLangs] = useState<LangEntry[]>([]);

  const addCert = () => setCerts((p) => [...p, { id: uid(), name: '' }]);
  const removeCert = (id: string) => setCerts((p) => p.filter((c) => c.id !== id));
  const updateCert = (id: string, name: string) =>
    setCerts((p) => p.map((c) => (c.id === id ? { ...c, name } : c)));

  const addLang = () => setLangs((p) => [...p, { id: uid(), language: '' }]);
  const removeLang = (id: string) => setLangs((p) => p.filter((l) => l.id !== id));
  const updateLang = (id: string, language: string) =>
    setLangs((p) => p.map((l) => (l.id === id ? { ...l, language } : l)));

  // Navigation
  const step1Fields: (keyof FormData)[] = [
    'first_name',
    'last_name',
    'email',
    'password',
    'confirm',
  ];
  const goNext = async () => {
    if (step === 1) {
      const ok = await trigger(step1Fields);
      if (!ok) return;
    }
    setStep((s) => Math.min(s + 1, 4));
  };
  const goBack = () => {
    if (step === 1) router.replace('/(auth)/select-plan');
    else setStep((s) => s - 1);
  };

  // Submit
  const onSubmit = async (data: FormData) => {
    try {
      const cpfClean = data.cpf?.replace(/\D/g, '') || undefined;
      const phoneClean = data.phone?.replace(/\D/g, '') || undefined;
      const birthISO = data.birth_date ? parseDateToISO(data.birth_date) : undefined;

      const academic_formations = formations
        .filter((f) => f.course_name.trim())
        .map((f, i) => ({
          level: f.level,
          course_name: f.course_name.trim(),
          order: i,
          institution: '',
          status: 'em_andamento' as const,
          modality: 'presencial' as const,
          start_date: new Date().toISOString().split('T')[0],
          end_date: null,
        }));

      const certifications = certs
        .filter((c) => c.name.trim())
        .map(({ id: _id, ...c }) => ({
          ...c,
          issuing_institution: '',
          obtained_date: new Date().toISOString().split('T')[0],
          expiry_date: null,
        }));

      const languages = langs
        .filter((l) => l.language.trim())
        .map(({ id: _id, ...l }) => ({
          ...l,
          reading_level: 'basico' as const,
          writing_level: 'basico' as const,
          speaking_level: 'basico' as const,
        }));

      await register({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        ...(cpfClean && { cpf: cpfClean }),
        ...(phoneClean && { phone: phoneClean }),
        ...(birthISO && { birth_date: birthISO }),
        ...(data.state && { state: data.state }),
        ...(data.city && { city: data.city }),
        ...(data.education_level && { education_level: data.education_level }),
        ...(data.raca_cor && { raca_cor: data.raca_cor }),
        is_mesario: data.is_mesario ?? false,
        is_jurado: data.is_jurado ?? false,
        is_military: data.is_military ?? false,
        pcd: data.pcd ?? false,
        academic_formations,
        certifications,
        languages,
        signup_plan: selectedPlan,
      } as any);
      router.replace('/(tabs)');
    } catch (err: any) {
      toastError('Erro ao criar conta', err?.message || 'Verifique os dados e tente novamente.');
    }
  };

  /* ── Render ─────────────────────────────────────────────────────────────── */
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <Animated.View style={headerStyle}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 14, paddingHorizontal: 18, paddingBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={goBack}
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
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}
              >
                Criar conta
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View style={[{ flex: 1, backgroundColor: colors.card, elevation: 8 }, formStyle]}>
          {/* Step indicator — fixo, fora do scroll */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 10,
              backgroundColor: colors.card,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            {STEPS.map((s, i) => {
              const n = i + 1;
              const done = step > n;
              const active = step === n;
              const isLast = i === STEPS.length - 1;
              return (
                <View
                  key={s.label}
                  style={{ flexDirection: 'row', alignItems: 'center', flex: isLast ? 0 : 1 }}
                >
                  <View style={{ alignItems: 'center', gap: 3 }}>
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: done || active ? '#4338ca' : colors.border,
                      }}
                    >
                      {done ? (
                        <Check size={13} color="white" strokeWidth={2.5} />
                      ) : (
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: active ? 'white' : colors.mutedForeground,
                          }}
                        >
                          {n}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: active || done ? '700' : '400',
                        color: active || done ? colors.primary : colors.mutedForeground,
                      }}
                    >
                      {s.label}
                    </Text>
                  </View>
                  {!isLast && (
                    <View
                      style={{
                        flex: 1,
                        height: 2,
                        marginHorizontal: 4,
                        marginBottom: 14,
                        borderRadius: 1,
                        backgroundColor: done ? '#4338ca' : colors.border,
                      }}
                    />
                  )}
                </View>
              );
            })}
          </View>

          {/* Banner do plano escolhido */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginHorizontal: 20,
              marginTop: 12,
              marginBottom: 4,
              paddingHorizontal: 14,
              paddingVertical: 10,
              backgroundColor: selectedPlan === 'free' ? '#f0fdf4' : '#ede9fe',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: selectedPlan === 'free' ? '#bbf7d0' : '#ddd6fe',
            }}
          >
            <View style={{ flex: 1, gap: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '600',
                  color: selectedPlan === 'free' ? '#16a34a' : '#6b38f2',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                Plano escolhido
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: colors.foreground,
                }}
              >
                {PLAN_LABELS[selectedPlan] ?? selectedPlan}
              </Text>
            </View>
            <Pressable
              onPress={() => router.replace('/(auth)/select-plan')}
              style={({ pressed }) => ({
                opacity: pressed ? 0.7 : 1,
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: selectedPlan === 'free' ? '#86efac' : '#c4b5fd',
                backgroundColor: selectedPlan === 'free' ? '#dcfce7' : '#f5f3ff',
              })}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: selectedPlan === 'free' ? '#16a34a' : '#6b38f2',
                }}
              >
                Alterar plano
              </Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 40,
              gap: 14,
            }}
          >
            {/* ── STEP 1: Identificação ── */}
            {step === 1 && (
              <>
                <SectionHeader
                  icon={<User size={14} color={colors.primary} />}
                  label="Dados pessoais"
                  colors={colors}
                />

                <Controller
                  control={control}
                  name="first_name"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Nome *"
                      placeholder="João"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.first_name?.message}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="last_name"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Sobrenome *"
                      placeholder="Silva"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.last_name?.message}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="cpf"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="CPF *"
                      placeholder="000.000.000-00"
                      keyboardType="numeric"
                      value={field.value}
                      onChangeText={(v) => field.onChange(maskCPF(v))}
                      error={errors.cpf?.message}
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="birth_date"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Nascimento *"
                      placeholder="DD/MM/AAAA"
                      keyboardType="numeric"
                      value={field.value}
                      onChangeText={(v) => field.onChange(maskDate(v))}
                      error={errors.birth_date?.message}
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="E-mail *"
                      placeholder="seu@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.email?.message}
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Telefone *"
                      placeholder="(00) 00000-0000"
                      keyboardType="phone-pad"
                      value={field.value}
                      onChangeText={(v) => field.onChange(maskPhone(v))}
                      error={errors.phone?.message}
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Senha *"
                      placeholder="Mínimo 8 caracteres"
                      secureTextEntry
                      autoComplete="new-password"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.password?.message}
                      returnKeyType="next"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="confirm"
                  render={({ field }) => (
                    <AppInput
                      overrideColors={colors}
                      label="Confirmar senha *"
                      placeholder="Repita a senha"
                      secureTextEntry
                      autoComplete="new-password"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.confirm?.message}
                      returnKeyType="done"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="state"
                  render={({ field }) => (
                    <AppSelect
                      overrideColors={colors}
                      label="Estado (UF)"
                      options={statesOptions}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecione o estado"
                      error={errors.state?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="city"
                  render={({ field }) => (
                    <AppSelect
                      overrideColors={colors}
                      label="Cidade"
                      options={citiesOptions}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={
                        loadingCities
                          ? 'Carregando...'
                          : selectedState
                            ? 'Selecione a cidade'
                            : 'Selecione o estado primeiro'
                      }
                      error={errors.city?.message}
                    />
                  )}
                />
              </>
            )}

            {/* ── STEP 2: Formação Acadêmica ── */}
            {step === 2 && (
              <>
                <SectionHeader
                  icon={<GraduationCap size={14} color={colors.primary} />}
                  label="Formação Acadêmica"
                  sub="Nível mais alto concluído ou em andamento"
                  colors={colors}
                />

                <Controller
                  control={control}
                  name="education_level"
                  render={({ field }) => (
                    <AppSelect
                      overrideColors={colors}
                      label="Nível de escolaridade"
                      options={EDUCATION_LEVELS}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecione seu nível..."
                    />
                  )}
                />

                {formations.map((f, idx) => (
                  <View
                    key={f.id}
                    style={{
                      backgroundColor: colors.background,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                      padding: 14,
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: colors.primary,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                        }}
                      >
                        Formação {idx + 1}
                      </Text>
                      <Pressable
                        onPress={() => removeFormation(f.id)}
                        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}
                      >
                        <Trash2 size={16} color={colors.destructive} />
                      </Pressable>
                    </View>
                    <AppSelect
                      overrideColors={colors}
                      label="Nível"
                      options={EDUCATION_LEVELS}
                      value={f.level}
                      onChange={(v) => updateFormation(f.id, 'level', v)}
                      placeholder="Selecione o nível..."
                    />
                    <AppInput
                      overrideColors={colors}
                      label="Curso *"
                      placeholder="Ex.: Direito, Engenharia Civil..."
                      value={f.course_name}
                      onChangeText={(v) => updateFormation(f.id, 'course_name', v)}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                  </View>
                ))}

                <AppButton
                  variant="outline"
                  size="sm"
                  onPress={addFormation}
                  icon={({ size, color }) => <Plus size={size} color={color} />}
                >
                  Adicionar Formação
                </AppButton>
              </>
            )}

            {/* ── STEP 3: Certificações & Idiomas ── */}
            {step === 3 && (
              <>
                {/* Certificações */}
                <SectionHeader
                  icon={<Award size={14} color={colors.primary} />}
                  label="Certificações"
                  sub="AWS, Azure, Scrum, ITIL, PMP e outros"
                  colors={colors}
                />

                {certs.map((cert) => (
                  <View
                    key={cert.id}
                    style={{
                      backgroundColor: colors.background,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                      padding: 14,
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: colors.primary,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                        }}
                      >
                        Certificação
                      </Text>
                      <Pressable
                        onPress={() => removeCert(cert.id)}
                        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}
                      >
                        <Trash2 size={16} color={colors.destructive} />
                      </Pressable>
                    </View>
                    <AppInput
                      overrideColors={colors}
                      label="Nome da certificação *"
                      placeholder="Ex.: AWS Solutions Architect, PMP..."
                      value={cert.name}
                      onChangeText={(v) => updateCert(cert.id, v)}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                  </View>
                ))}

                <AppButton
                  variant="outline"
                  size="sm"
                  onPress={addCert}
                  icon={({ size, color }) => <Plus size={size} color={color} />}
                >
                  Adicionar certificação
                </AppButton>

                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />

                {/* Idiomas */}
                <SectionHeader
                  icon={<Globe size={14} color={colors.primary} />}
                  label="Idiomas"
                  sub="Informe seus idiomas e nível de proficiência"
                  colors={colors}
                />

                {langs.map((lang) => (
                  <View
                    key={lang.id}
                    style={{
                      backgroundColor: colors.background,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                      padding: 14,
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: colors.primary,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                        }}
                      >
                        Idioma
                      </Text>
                      <Pressable
                        onPress={() => removeLang(lang.id)}
                        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}
                      >
                        <Trash2 size={16} color={colors.destructive} />
                      </Pressable>
                    </View>
                    <AppSelect
                      overrideColors={colors}
                      label="Idioma *"
                      options={POPULAR_LANGUAGES}
                      value={lang.language}
                      onChange={(v) => updateLang(lang.id, v)}
                      placeholder="Selecione..."
                    />
                  </View>
                ))}

                <AppButton
                  variant="outline"
                  size="sm"
                  onPress={addLang}
                  icon={({ size, color }) => <Plus size={size} color={color} />}
                >
                  Adicionar idioma
                </AppButton>
              </>
            )}

            {/* ── STEP 4: Perfil / Critérios ── */}
            {step === 4 && (
              <>
                <SectionHeader
                  icon={<ShieldCheck size={14} color={colors.primary} />}
                  label="Critérios de desempate"
                  sub="Informações utilizadas em desempate em concursos públicos"
                  colors={colors}
                />

                <Controller
                  control={control}
                  name="raca_cor"
                  render={({ field }) => (
                    <AppSelect
                      overrideColors={colors}
                      label="Raça / cor"
                      options={RACA_OPTIONS}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      placeholder="Selecione"
                    />
                  )}
                />

                {(
                  [
                    {
                      name: 'is_mesario' as const,
                      label: 'Já atuou como mesário eleitoral?',
                      desc: 'Participa de eleições como mesário',
                    },
                    {
                      name: 'is_jurado' as const,
                      label: 'Já atuou como jurado do Tribunal do Júri?',
                      desc: 'Apto a servir como jurado',
                    },
                    {
                      name: 'is_military' as const,
                      label: 'Prestou serviço militar obrigatório?',
                      desc: 'Membro das Forças Armadas ou PM',
                    },
                    {
                      name: 'pcd' as const,
                      label: 'Pessoa com deficiência (PCD)?',
                      desc: 'Tenho direito a vagas reservadas PCD',
                    },
                  ] as const
                ).map((item) => (
                  <View
                    key={item.name}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      backgroundColor: colors.background,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 14,
                      padding: 14,
                    }}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground }}>
                        {item.label}
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.mutedForeground, lineHeight: 16 }}>
                        {item.desc}
                      </Text>
                    </View>
                    <Controller
                      control={control}
                      name={item.name}
                      render={({ field }) => (
                        <Switch value={!!field.value} onValueChange={field.onChange} />
                      )}
                    />
                  </View>
                ))}

                {/* Resumo */}
                <View
                  style={{
                    backgroundColor: '#f0fdf4',
                    borderWidth: 1,
                    borderColor: '#bbf7d0',
                    borderRadius: 14,
                    padding: 14,
                    gap: 4,
                  }}
                >
                  <Text
                    style={{ fontSize: 13, fontWeight: '700', color: '#16a34a', marginBottom: 4 }}
                  >
                    Pronto para criar sua conta
                  </Text>
                  <Text style={{ fontSize: 12, color: '#15803d' }}>
                    • Nível:{' '}
                    {EDUCATION_LEVELS.find((l) => l.value === watch('education_level'))?.label ||
                      'Não informado'}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#15803d' }}>
                    • Formações: {formations.filter((f) => f.course_name.trim()).length} registradas
                  </Text>
                  <Text style={{ fontSize: 12, color: '#15803d' }}>
                    • Certificações: {certs.filter((c) => c.name).length}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#15803d' }}>
                    • Idiomas: {langs.filter((l) => l.language).length}
                  </Text>
                </View>
              </>
            )}

            {/* CTA */}
            <View style={{ gap: 10, marginTop: 8 }}>
              {step < 4 ? (
                <TouchableOpacity
                  onPress={goNext}
                  activeOpacity={0.88}
                  style={{ borderRadius: 14, overflow: 'hidden' }}
                >
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingVertical: 16,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      borderRadius: 14,
                    }}
                  >
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Próximo</Text>
                    <ArrowRight size={18} color="white" strokeWidth={2.5} />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <Pressable
                  onPress={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  style={({ pressed }) => ({
                    borderRadius: 14,
                    overflow: 'hidden',
                    opacity: isSubmitting || pressed ? 0.82 : 1,
                  })}
                >
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingVertical: 16,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      borderRadius: 14,
                    }}
                  >
                    <Check size={18} color="white" strokeWidth={2.5} />
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                      {isSubmitting ? 'Criando conta...' : 'Criar conta'}
                    </Text>
                  </LinearGradient>
                </Pressable>
              )}
              {step > 1 && (
                <TouchableOpacity
                  onPress={goBack}
                  activeOpacity={0.88}
                  style={{ borderRadius: 14, overflow: 'hidden' }}
                >
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingVertical: 16,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      borderRadius: 14,
                    }}
                  >
                    <ArrowLeft size={18} color="white" strokeWidth={2.5} />
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Voltar</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>

            {step === 1 && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: 4,
                }}
              >
                <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>Já tem conta? </Text>
                <Link href="/(auth)/login" asChild>
                  <Pressable accessibilityRole="link">
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>
                      Entrar
                    </Text>
                  </Pressable>
                </Link>
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ── Section header helper ───────────────────────────────────────────────────── */
function SectionHeader({
  icon,
  label,
  sub,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  colors: any;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 }}>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          backgroundColor: colors.primary + '1a',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>{label}</Text>
        {sub && <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{sub}</Text>}
      </View>
    </View>
  );
}
