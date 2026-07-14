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
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, User, MapPin, Smile, GraduationCap, Award, Globe, Briefcase } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { Switch } from '@/components/ui/Switch';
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
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

type FormData = z.infer<typeof registerSchema>;

const EDUCATION_OPTIONS = [
  { label: 'Ensino Médio', value: 'ensino_medio' },
  { label: 'Técnico', value: 'tecnico' },
  { label: 'Certificação', value: 'certificacao' },
  { label: 'Graduação', value: 'graduacao' },
  { label: 'Especialização', value: 'especializacao' },
  { label: 'Mestrado', value: 'mestrado' },
  { label: 'Doutorado', value: 'doutorado' },
];

const RACA_OPTIONS = [
  { label: 'Não informado', value: 'nao_informado' },
  { label: 'Branco', value: 'branco' },
  { label: 'Preto', value: 'preto' },
  { label: 'Pardo', value: 'pardo' },
  { label: 'Amarelo', value: 'amarelo' },
  { label: 'Indígena', value: 'indigena' },
];


// Fallback estático enquanto a API do IBGE carrega
const STATES_FALLBACK = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
].map((s) => ({ label: s, value: s }));

function maskCPF(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10)
    return d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  return d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
}

function maskDate(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2');
}

function parseDateToISO(v: string): string | undefined {
  const parts = v.split('/');
  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return undefined;
}

const FORMATION_LEVEL_OPTIONS = [
  { label: 'Ensino Médio', value: 'ensino_medio' },
  { label: 'Técnico', value: 'tecnico' },
  { label: 'Graduação', value: 'graduacao' },
  { label: 'Especialização', value: 'especializacao' },
  { label: 'Mestrado', value: 'mestrado' },
  { label: 'Doutorado', value: 'doutorado' },
];
const FORMATION_STATUS_OPTIONS = [
  { label: 'Em andamento', value: 'em_andamento' },
  { label: 'Concluído', value: 'concluido' },
  { label: 'Trancado', value: 'trancado' },
  { label: 'Abandonado', value: 'abandonado' },
];
const FORMATION_MODALITY_OPTIONS = [
  { label: 'Presencial', value: 'presencial' },
  { label: 'Semipresencial', value: 'semipresencial' },
  { label: 'EAD', value: 'ead' },
];
const LANGUAGE_LEVEL_OPTIONS = [
  { label: 'Básico', value: 'basico' },
  { label: 'Intermediário', value: 'intermediario' },
  { label: 'Avançado', value: 'avancado' },
  { label: 'Fluente', value: 'fluente' },
  { label: 'Nativo', value: 'nativo' },
];

const STEPS = [
  { label: 'Conta', icon: User },
  { label: 'Dados', icon: MapPin },
  { label: 'Perfil', icon: Smile },
  { label: 'Extras', icon: GraduationCap },
];

export default function RegisterScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);

  const headerOpacity = useSharedValue(0);
  const formY = useSharedValue(40);
  const formOpacity = useSharedValue(0);
  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 400 });
    formY.value = withDelay(80, withSpring(0, { damping: 22, stiffness: 120 }));
    formOpacity.value = withDelay(80, withTiming(1, { duration: 350 }));
  }, []);
  const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formY.value }],
  }));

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
      first_name: '', last_name: '', email: '', password: '', confirm: '',
      cpf: '', phone: '', birth_date: '', state: '', city: '',
      education_level: '', raca_cor: '',
      is_mesario: false, is_jurado: false, is_military: false, pcd: false,
    },
  });

  const [academic, setAcademic] = useState({ institution: '', course_name: '', level: '', status: 'em_andamento', modality: 'presencial' });
  const [certification, setCertification] = useState({ name: '', issuing_institution: '', obtained_date: '' });
  const [language, setLanguage] = useState({ language: '', reading_level: 'basico', writing_level: 'basico', speaking_level: 'basico' });
  const [professional, setProfessional] = useState({ current_position: '', years_experience: '', main_area: '', specialization_area: '' });

  const [statesOptions, setStatesOptions] = useState(STATES_FALLBACK);
  const [citiesOptions, setCitiesOptions] = useState<{ label: string; value: string }[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const selectedState = watch('state');

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
      .then((r) => r.json())
      .then((data: Array<{ sigla: string; nome: string }>) =>
        setStatesOptions(data.map((s) => ({ label: `${s.sigla} — ${s.nome}`, value: s.sigla })))
      )
      .catch(() => {}); // mantém fallback estático
  }, []);

  useEffect(() => {
    if (!selectedState) { setCitiesOptions([]); return; }
    setValue('city', '');
    setLoadingCities(true);
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedState}/municipios?orderBy=nome`)
      .then((r) => r.json())
      .then((data: Array<{ nome: string }>) =>
        setCitiesOptions(data.map((c) => ({ label: c.nome, value: c.nome })))
      )
      .catch(() => setCitiesOptions([]))
      .finally(() => setLoadingCities(false));
  }, [selectedState]);

  const step1Fields: (keyof FormData)[] = ['first_name', 'last_name', 'email', 'password', 'confirm'];

  const goNext = async () => {
    if (step === 1) {
      const ok = await trigger(step1Fields);
      if (!ok) return;
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const goBack = () => {
    if (step === 1) router.replace('/(auth)/login');
    else setStep((s) => s - 1);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const cpfClean = data.cpf?.replace(/\D/g, '') || undefined;
      const phoneClean = data.phone?.replace(/\D/g, '') || undefined;
      const birthISO = data.birth_date ? parseDateToISO(data.birth_date) : undefined;

      const academicFormations = academic.institution && academic.course_name && academic.level
        ? [{ institution: academic.institution, course_name: academic.course_name, level: academic.level, status: academic.status, modality: academic.modality, start_date: new Date().toISOString().split('T')[0], end_date: null }]
        : [];

      const certifications = certification.name && certification.issuing_institution && certification.obtained_date
        ? [{ name: certification.name, issuing_institution: certification.issuing_institution, obtained_date: parseDateToISO(certification.obtained_date) || certification.obtained_date, expiry_date: null }]
        : [];

      const languages = language.language
        ? [{ language: language.language, reading_level: language.reading_level, writing_level: language.writing_level, speaking_level: language.speaking_level }]
        : [];

      const prof = professional.current_position || professional.years_experience || professional.main_area
        ? { current_position: professional.current_position || undefined, years_experience: professional.years_experience ? Number(professional.years_experience) : undefined, main_area: professional.main_area || undefined, specialization_area: professional.specialization_area || undefined }
        : undefined;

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
        academic_formations: academicFormations,
        certifications,
        languages,
        ...(prof && { professional: prof }),
      } as any);

      router.replace('/(tabs)');
    } catch (err: any) {
      const msg = err?.message || 'Verifique os dados e tente novamente.';
      toastError('Erro ao criar conta', msg);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header fora do KAV para não encolher com o teclado */}
      <Animated.View style={headerStyle}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 14, paddingHorizontal: 18, paddingBottom: 24 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={goBack}
              style={({ pressed }) => ({
                width: 38, height: 38, borderRadius: 11,
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
                backgroundColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center', justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ArrowLeft size={18} color="white" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
                Criar conta
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* KAV envolve apenas o form card */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Form card */}
        <Animated.View style={[{ flex: 1, backgroundColor: colors.card, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 8 }, formStyle]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40, gap: 14 }}
          >
            {/* ── STEP INDICATOR ── */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              {STEPS.map((s, i) => {
                const n = i + 1;
                const done = step > n;
                const active = step === n;
                const isLast = i === STEPS.length - 1;
                return (
                  <View key={s.label} style={{ flexDirection: 'row', alignItems: 'center', flex: isLast ? 0 : 1 }}>
                    {/* Circle + label */}
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <View style={{
                        width: 32, height: 32, borderRadius: 16,
                        alignItems: 'center', justifyContent: 'center',
                        backgroundColor: done ? '#4338ca' : active ? '#4338ca' : colors.border,
                        borderWidth: active && !done ? 2 : 0,
                        borderColor: '#4338ca',
                      }}>
                        {done
                          ? <Check size={15} color="white" strokeWidth={2.5} />
                          : <Text style={{ fontSize: 13, fontWeight: '700', color: active ? 'white' : colors.mutedForeground }}>{n}</Text>
                        }
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: active || done ? '700' : '400', color: active || done ? colors.primary : colors.mutedForeground }}>
                        {s.label}
                      </Text>
                    </View>
                    {/* Connector line */}
                    {!isLast && (
                      <View style={{ flex: 1, height: 2, marginHorizontal: 6, marginBottom: 16, borderRadius: 1, backgroundColor: done ? '#4338ca' : colors.border }} />
                    )}
                  </View>
                );
              })}
            </View>

            {/* ── STEP 1: CONTA ── */}
            {step === 1 && (
              <>
                <Controller control={control} name="first_name" render={({ field }) => (
                  <AppInput label="Nome" placeholder="Seu nome" value={field.value} onChangeText={field.onChange} error={errors.first_name?.message} autoCapitalize="words" returnKeyType="next" />
                )} />

                <Controller control={control} name="last_name" render={({ field }) => (
                  <AppInput label="Sobrenome" placeholder="Seu sobrenome" value={field.value} onChangeText={field.onChange} error={errors.last_name?.message} autoCapitalize="words" returnKeyType="next" />
                )} />

                <Controller control={control} name="email" render={({ field }) => (
                  <AppInput label="E-mail" placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={field.value} onChangeText={field.onChange} error={errors.email?.message} returnKeyType="next" />
                )} />

                <Controller control={control} name="password" render={({ field }) => (
                  <AppInput label="Senha" placeholder="Mínimo 8 caracteres" secureTextEntry autoComplete="new-password" value={field.value} onChangeText={field.onChange} error={errors.password?.message} returnKeyType="next" />
                )} />

                <Controller control={control} name="confirm" render={({ field }) => (
                  <AppInput label="Confirmar senha" placeholder="Repita a senha" secureTextEntry autoComplete="new-password" value={field.value} onChangeText={field.onChange} error={errors.confirm?.message} returnKeyType="done" />
                )} />
              </>
            )}

            {/* ── STEP 2: DADOS PESSOAIS ── */}
            {step === 2 && (
              <>
                <Controller control={control} name="cpf" render={({ field }) => (
                  <AppInput
                    label="CPF"
                    placeholder="000.000.000-00"
                    keyboardType="numeric"
                    value={field.value}
                    onChangeText={(v) => field.onChange(maskCPF(v))}
                    error={errors.cpf?.message}
                    returnKeyType="next"
                  />
                )} />

                <Controller control={control} name="phone" render={({ field }) => (
                  <AppInput
                    label="Telefone"
                    placeholder="(00) 00000-0000"
                    keyboardType="phone-pad"
                    value={field.value}
                    onChangeText={(v) => field.onChange(maskPhone(v))}
                    error={errors.phone?.message}
                    returnKeyType="next"
                  />
                )} />

                <Controller control={control} name="birth_date" render={({ field }) => (
                  <AppInput
                    label="Data de nascimento"
                    placeholder="DD/MM/AAAA"
                    keyboardType="numeric"
                    value={field.value}
                    onChangeText={(v) => field.onChange(maskDate(v))}
                    error={errors.birth_date?.message}
                    returnKeyType="next"
                  />
                )} />

                <Controller control={control} name="state" render={({ field }) => (
                  <AppSelect
                    label="Estado (UF)"
                    options={statesOptions}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Selecione o estado"
                    error={errors.state?.message}
                  />
                )} />

                <Controller control={control} name="city" render={({ field }) => (
                  <AppSelect
                    label="Cidade"
                    options={citiesOptions}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={
                      loadingCities
                        ? 'Carregando cidades...'
                        : selectedState
                        ? 'Selecione a cidade'
                        : 'Selecione o estado primeiro'
                    }
                    error={errors.city?.message}
                  />
                )} />
              </>
            )}

            {/* ── STEP 3: PERFIL ── */}
            {step === 3 && (
              <>
                <Controller control={control} name="education_level" render={({ field }) => (
                  <AppSelect
                    label="Nível de escolaridade"
                    options={EDUCATION_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Selecione"
                    error={errors.education_level?.message}
                  />
                )} />

                <Controller control={control} name="raca_cor" render={({ field }) => (
                  <AppSelect
                    label="Raça / cor"
                    options={RACA_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Selecione"
                    error={errors.raca_cor?.message}
                  />
                )} />

                {/* Toggles */}
                {([
                  { name: 'is_mesario' as const, label: 'Sou mesário eleitoral', desc: 'Participa de eleições como mesário' },
                  { name: 'is_jurado' as const, label: 'Sou jurado', desc: 'Apto a servir como jurado do Tribunal do Júri' },
                  { name: 'is_military' as const, label: 'Sou militar', desc: 'Membro das Forças Armadas ou Polícia Militar' },
                  { name: 'pcd' as const, label: 'Pessoa com deficiência (PCD)', desc: 'Tenho direito a vagas reservadas PCD' },
                ] as const).map((item) => (
                  <View
                    key={item.name}
                    style={{
                      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                      gap: 12, backgroundColor: colors.background,
                      borderWidth: 1, borderColor: colors.border,
                      borderRadius: 14, padding: 14,
                    }}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground }}>{item.label}</Text>
                      <Text style={{ fontSize: 12, color: colors.mutedForeground, lineHeight: 17 }}>{item.desc}</Text>
                    </View>
                    <Controller control={control} name={item.name} render={({ field }) => (
                      <Switch value={!!field.value} onValueChange={field.onChange} />
                    )} />
                  </View>
                ))}
              </>
            )}

            {/* ── STEP 4: DADOS COMPLEMENTARES ── */}
            {step === 4 && (
              <>
                {/* Formação Acadêmica */}
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <GraduationCap size={17} color={colors.primary} strokeWidth={2} />
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>Formação Acadêmica</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>(opcional)</Text>
                  </View>
                  <AppInput label="Instituição" placeholder="Ex: USP, UFMG..." value={academic.institution} onChangeText={(v) => setAcademic((a) => ({ ...a, institution: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Nome do curso" placeholder="Ex: Direito, Administração..." value={academic.course_name} onChangeText={(v) => setAcademic((a) => ({ ...a, course_name: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppSelect label="Nível" options={FORMATION_LEVEL_OPTIONS} value={academic.level} onChange={(v) => setAcademic((a) => ({ ...a, level: v }))} placeholder="Selecione o nível" />
                  <AppSelect label="Situação" options={FORMATION_STATUS_OPTIONS} value={academic.status} onChange={(v) => setAcademic((a) => ({ ...a, status: v }))} placeholder="Selecione" />
                  <AppSelect label="Modalidade" options={FORMATION_MODALITY_OPTIONS} value={academic.modality} onChange={(v) => setAcademic((a) => ({ ...a, modality: v }))} placeholder="Selecione" />
                </View>

                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />

                {/* Certificação */}
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Award size={17} color={colors.primary} strokeWidth={2} />
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>Certificação</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>(opcional)</Text>
                  </View>
                  <AppInput label="Nome da certificação" placeholder="Ex: OAB, CRC, PMP..." value={certification.name} onChangeText={(v) => setCertification((c) => ({ ...c, name: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Instituição emissora" placeholder="Ex: CFO, PMI..." value={certification.issuing_institution} onChangeText={(v) => setCertification((c) => ({ ...c, issuing_institution: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Data de obtenção" placeholder="DD/MM/AAAA" keyboardType="numeric" value={certification.obtained_date} onChangeText={(v) => setCertification((c) => ({ ...c, obtained_date: maskDate(v) }))} returnKeyType="next" />
                </View>

                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />

                {/* Idioma */}
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Globe size={17} color={colors.primary} strokeWidth={2} />
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>Idioma</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>(opcional)</Text>
                  </View>
                  <AppInput label="Idioma" placeholder="Ex: Inglês, Espanhol..." value={language.language} onChangeText={(v) => setLanguage((l) => ({ ...l, language: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppSelect label="Leitura" options={LANGUAGE_LEVEL_OPTIONS} value={language.reading_level} onChange={(v) => setLanguage((l) => ({ ...l, reading_level: v }))} placeholder="Selecione" />
                  <AppSelect label="Escrita" options={LANGUAGE_LEVEL_OPTIONS} value={language.writing_level} onChange={(v) => setLanguage((l) => ({ ...l, writing_level: v }))} placeholder="Selecione" />
                  <AppSelect label="Conversação" options={LANGUAGE_LEVEL_OPTIONS} value={language.speaking_level} onChange={(v) => setLanguage((l) => ({ ...l, speaking_level: v }))} placeholder="Selecione" />
                </View>

                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />

                {/* Perfil Profissional */}
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Briefcase size={17} color={colors.primary} strokeWidth={2} />
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>Perfil Profissional</Text>
                    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>(opcional)</Text>
                  </View>
                  <AppInput label="Cargo atual" placeholder="Ex: Analista, Advogado..." value={professional.current_position} onChangeText={(v) => setProfessional((p) => ({ ...p, current_position: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Área principal" placeholder="Ex: Direito, TI, Saúde..." value={professional.main_area} onChangeText={(v) => setProfessional((p) => ({ ...p, main_area: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Área de especialização" placeholder="Ex: Direito Tributário..." value={professional.specialization_area} onChangeText={(v) => setProfessional((p) => ({ ...p, specialization_area: v }))} autoCapitalize="words" returnKeyType="next" />
                  <AppInput label="Anos de experiência" placeholder="Ex: 5" keyboardType="numeric" value={professional.years_experience} onChangeText={(v) => setProfessional((p) => ({ ...p, years_experience: v.replace(/\D/g, '') }))} returnKeyType="done" />
                </View>
              </>
            )}

            {/* CTA buttons */}
            <View style={{ gap: 10, marginTop: 8 }}>
              {step < 4 ? (
                <TouchableOpacity onPress={goNext} activeOpacity={0.88} style={{ borderRadius: 14, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14 }}
                  >
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Próximo</Text>
                    <ArrowRight size={18} color="white" strokeWidth={2.5} />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <Pressable
                  onPress={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: isSubmitting || pressed ? 0.82 : 1 })}
                >
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14 }}
                  >
                    <Check size={18} color="white" strokeWidth={2.5} />
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                      {isSubmitting ? 'Criando conta...' : 'Criar conta'}
                    </Text>
                  </LinearGradient>
                </Pressable>
              )}

            </View>

            {step === 1 && (
              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4 }}>
                <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>Já tem conta? </Text>
                <Link href="/(auth)/login" asChild>
                  <Pressable accessibilityRole="link">
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>Entrar</Text>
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
