import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus, X, Brain, Globe, Lock, Check, MapPin } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppSelect } from '@/components/ui/AppSelect';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { SimuladosAPI } from '@/api/simulados';
import { CatalogAPI } from '@/api/catalog';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { QuizCreatePayload, Locality } from '@/types/quiz';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { SIMULADOS_SUBSCRIPTION_REQUIRED } from '@/constants/subscription';
import { useAuthStore } from '@/store/authStore';

// ─── Constants ───────────────────────────────────────────────────────────────

const TIEBREAK_OPTIONS = [
  { value: 'maior_idade', label: 'Maior idade' },
  { value: 'mesario', label: 'Mesário eleitoral' },
  { value: 'jurado', label: 'Júri popular' },
  { value: 'servico_militar', label: 'Serviço militar' },
  { value: 'maior_titulacao', label: 'Maior titulação' },
] as const;

const ESTADOS = [
  { label: 'Acre (AC)', value: 'AC', name: 'Acre' },
  { label: 'Alagoas (AL)', value: 'AL', name: 'Alagoas' },
  { label: 'Amapá (AP)', value: 'AP', name: 'Amapá' },
  { label: 'Amazonas (AM)', value: 'AM', name: 'Amazonas' },
  { label: 'Bahia (BA)', value: 'BA', name: 'Bahia' },
  { label: 'Ceará (CE)', value: 'CE', name: 'Ceará' },
  { label: 'Distrito Federal (DF)', value: 'DF', name: 'Distrito Federal' },
  { label: 'Espírito Santo (ES)', value: 'ES', name: 'Espírito Santo' },
  { label: 'Goiás (GO)', value: 'GO', name: 'Goiás' },
  { label: 'Maranhão (MA)', value: 'MA', name: 'Maranhão' },
  { label: 'Mato Grosso (MT)', value: 'MT', name: 'Mato Grosso' },
  { label: 'Mato Grosso do Sul (MS)', value: 'MS', name: 'Mato Grosso do Sul' },
  { label: 'Minas Gerais (MG)', value: 'MG', name: 'Minas Gerais' },
  { label: 'Pará (PA)', value: 'PA', name: 'Pará' },
  { label: 'Paraíba (PB)', value: 'PB', name: 'Paraíba' },
  { label: 'Paraná (PR)', value: 'PR', name: 'Paraná' },
  { label: 'Pernambuco (PE)', value: 'PE', name: 'Pernambuco' },
  { label: 'Piauí (PI)', value: 'PI', name: 'Piauí' },
  { label: 'Rio de Janeiro (RJ)', value: 'RJ', name: 'Rio de Janeiro' },
  { label: 'Rio Grande do Norte (RN)', value: 'RN', name: 'Rio Grande do Norte' },
  { label: 'Rio Grande do Sul (RS)', value: 'RS', name: 'Rio Grande do Sul' },
  { label: 'Rondônia (RO)', value: 'RO', name: 'Rondônia' },
  { label: 'Roraima (RR)', value: 'RR', name: 'Roraima' },
  { label: 'Santa Catarina (SC)', value: 'SC', name: 'Santa Catarina' },
  { label: 'São Paulo (SP)', value: 'SP', name: 'São Paulo' },
  { label: 'Sergipe (SE)', value: 'SE', name: 'Sergipe' },
  { label: 'Tocantins (TO)', value: 'TO', name: 'Tocantins' },
];

const ESTADO_MAP: Record<string, string> = Object.fromEntries(
  ESTADOS.map((e) => [e.value, e.name]),
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseDateBR(input: string): string | null {
  const clean = input.replace(/\D/g, '');
  if (clean.length !== 8) return null;
  const day = clean.slice(0, 2);
  const month = clean.slice(2, 4);
  const year = clean.slice(4, 8);
  const iso = year + '-' + month + '-' + day;
  if (isNaN(Date.parse(iso))) return null;
  return iso + 'T00:00:00-03:00';
}

function maskDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.slice(0, 2) + '/' + digits.slice(2);
  return digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: string }) {
  const { colors } = useColorScheme();
  return (
    <Text
      style={{
        fontSize: 13,
        fontWeight: '700',
        color: colors.mutedForeground,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
      }}
    >
      {children}
    </Text>
  );
}

function TogglePair<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: React.ElementType }[];
}) {
  const { colors } = useColorScheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            activeOpacity={0.8}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: 12,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: active ? colors.primary : colors.border,
              backgroundColor: active ? colors.primary + '10' : colors.background,
            }}
          >
            {Icon ? (
              <Icon size={15} color={active ? colors.primary : colors.mutedForeground} />
            ) : null}
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: active ? colors.primary : colors.mutedForeground,
              }}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function CriarSimuladoScreen() {
  const { colors } = useColorScheme();
  const requiresSubscription = useAuthStore((s) => s.canAccessSimulados === false);

  // Disciplines state
  const [disciplines, setDisciplines] = useState<
    { discipline_id: string; discipline_name: string; question_count: number }[]
  >([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [questionCount, setQuestionCount] = useState('10');

  // Controlled states outside RHF
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [isIndeterminate, setIsIndeterminate] = useState(true);
  const [scoringMode, setScoringMode] = useState<'standard' | 'negative'>('standard');
  const [tiebreak, setTiebreak] = useState<string[]>([]);

  // Localities state
  const [localities, setLocalities] = useState<Partial<Locality>[]>([]);
  const [localState, setLocalState] = useState('');
  const [localCity, setLocalCity] = useState('');
  const [localImmediate, setLocalImmediate] = useState('');
  const [localReserve, setLocalReserve] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      nature: '',
      banca: '',
      cargo: '',
      orgao: '',
      edital: '',
      time_limit_minutes: '',
      allowed_attempts: '',
      max_participants: '',
      start_date: '',
      end_date: '',
    },
  });

  // Catalog
  const { data: natures } = useQuery({
    queryKey: ['natures'],
    queryFn: () => CatalogAPI.natures(),
  });
  const { data: bancas } = useQuery({ queryKey: ['bancas'], queryFn: () => CatalogAPI.bancas() });
  const { data: disciplineList } = useQuery({
    queryKey: ['disciplines'],
    queryFn: () => CatalogAPI.disciplines(),
  });

  const natureOptions = (natures ?? []).map((n) => ({ label: n.name, value: n.id }));
  const bancaOptions = (bancas ?? []).map((b) => ({
    label: b.name + (b.sigla ? ' (' + b.sigla + ')' : ''),
    value: b.id,
  }));
  const disciplineOptions = (disciplineList ?? []).map((d) => ({ label: d.name, value: d.id }));

  // Disciplines
  const addDiscipline = () => {
    if (!selectedDiscipline) return;
    const disc = disciplineList?.find((d) => d.id === selectedDiscipline);
    if (!disc || disciplines.some((d) => d.discipline_id === disc.id)) return;
    setDisciplines((prev) => [
      ...prev,
      {
        discipline_id: disc.id,
        discipline_name: disc.name,
        question_count: Number(questionCount) || 10,
      },
    ]);
    setSelectedDiscipline('');
    setQuestionCount('10');
  };

  // Tiebreak
  const toggleTiebreak = (val: string) => {
    setTiebreak((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
  };

  // Localities
  const addLocality = () => {
    if (!localImmediate) {
      toastError('Campo obrigatório', 'Informe o número de vagas imediatas');
      return;
    }
    const entry: Partial<Locality> = {
      immediate_vacancies: Number(localImmediate) || 0,
      reserve_vacancies: Number(localReserve) || 0,
    };
    if (localState) {
      entry.state_code = localState;
      entry.state_name = ESTADO_MAP[localState] ?? localState;
      entry.scope_type = localCity.trim() ? 'municipal' : 'estadual';
    } else {
      entry.scope_type = 'nacional';
    }
    if (localCity.trim()) entry.city_name = localCity.trim();
    setLocalities((prev) => [...prev, entry]);
    setLocalState('');
    setLocalCity('');
    setLocalImmediate('');
    setLocalReserve('');
  };

  const localityLabel = (loc: Partial<Locality>) => {
    if (loc.scope_type === 'nacional') return 'Nacional';
    if (loc.scope_type === 'estadual') return loc.state_code ?? '';
    return (loc.city_name ?? '') + ' — ' + (loc.state_code ?? '');
  };

  // Submit
  const createMutation = useMutation({
    mutationFn: (data: QuizCreatePayload) => SimuladosAPI.create(data),
    onSuccess: (quiz) => {
      toastSuccess('Simulado criado!');
      router.replace(('/simulados/' + quiz.id + '/informacoes') as any);
    },
    onError: (err) => toastError('Erro ao criar', err.message),
  });

  const onSubmit = (data: any) => {
    if (requiresSubscription) return toastError('Erro ao criar', SIMULADOS_SUBSCRIPTION_REQUIRED);
    if (!data.title?.trim()) return toastError('Campo obrigatório', 'Informe o título');
    if (!data.nature) return toastError('Campo obrigatório', 'Selecione a natureza');
    if (disciplines.length === 0)
      return toastError('Campo obrigatório', 'Adicione ao menos uma disciplina');

    let start_date: string | null = null;
    let end_date: string | null = null;

    if (!isIndeterminate) {
      if (!data.start_date) return toastError('Campo obrigatório', 'Informe a data de início');
      if (!data.end_date) return toastError('Campo obrigatório', 'Informe a data de fim');
      start_date = parseDateBR(data.start_date);
      end_date = parseDateBR(data.end_date);
      if (!start_date) return toastError('Data inválida', 'Formato esperado: DD/MM/AAAA');
      if (!end_date) return toastError('Data inválida', 'Formato esperado: DD/MM/AAAA');
    }

    createMutation.mutate({
      title: data.title.trim(),
      description: data.description?.trim() || undefined,
      nature: data.nature,
      banca: data.banca || undefined,
      cargo: data.cargo?.trim() || 'Não informado',
      orgao: data.orgao?.trim() || undefined,
      edital: data.edital?.trim() || undefined,
      visibility,
      is_indeterminate: isIndeterminate,
      start_date,
      end_date,
      time_limit_minutes: data.time_limit_minutes ? Number(data.time_limit_minutes) : null,
      allowed_attempts: data.allowed_attempts ? Number(data.allowed_attempts) : null,
      max_participants: data.max_participants ? Number(data.max_participants) : null,
      scoring_mode: scoringMode,
      tiebreak_criteria: tiebreak.length > 0 ? tiebreak : undefined,
      disciplines,
      localities,
    } as any);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="Criar Simulado" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* AI Banner */}
          <TouchableOpacity
            onPress={() => router.push('/criar-ia' as any)}
            activeOpacity={0.85}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              backgroundColor: 'hsl(272, 62%, 44%)',
              borderRadius: 16,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Brain size={22} color="white" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: 'white' }}>Criar com IA</Text>
              <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>
                Faça upload do edital PDF e deixe a IA trabalhar
              </Text>
            </View>
            <View
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: 'white' }}>Usar</Text>
            </View>
          </TouchableOpacity>

          {/* ── Identificação ─────────────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <SectionTitle>Identificação</SectionTitle>

            <Controller
              control={control}
              name="title"
              rules={{ required: 'Informe o título' }}
              render={({ field }) => (
                <AppInput
                  label="Título *"
                  placeholder="Ex: Simulado TRT 2025 — Analista"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.title?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <AppInput
                  label="Descrição"
                  placeholder="Descreva o simulado (opcional)"
                  value={field.value}
                  onChangeText={field.onChange}
                  multiline
                  numberOfLines={3}
                />
              )}
            />

            <Controller
              control={control}
              name="cargo"
              render={({ field }) => (
                <AppInput
                  label="Cargo"
                  placeholder="Ex: Analista Judiciário"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />

            <Controller
              control={control}
              name="orgao"
              render={({ field }) => (
                <AppInput
                  label="Órgão"
                  placeholder="Ex: TRT-2"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />

            <Controller
              control={control}
              name="edital"
              render={({ field }) => (
                <AppInput
                  label="Edital"
                  placeholder="Ex: 001/2025"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />
          </Card>

          {/* ── Classificação ─────────────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <SectionTitle>Classificação</SectionTitle>

            <Controller
              control={control}
              name="nature"
              render={({ field }) => (
                <AppSelect
                  label="Natureza *"
                  options={natureOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Selecione a natureza"
                  error={errors.nature?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="banca"
              render={({ field }) => (
                <AppSelect
                  label="Banca"
                  options={bancaOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Selecione a banca (opcional)"
                />
              )}
            />
          </Card>

          {/* ── Período ───────────────────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <SectionTitle>Período</SectionTitle>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>
                  Prazo indeterminado
                </Text>
                <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>
                  Sem data de início ou fim definidas
                </Text>
              </View>
              <Switch value={isIndeterminate} onValueChange={setIsIndeterminate} />
            </View>

            {!isIndeterminate && (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="start_date"
                    render={({ field }) => (
                      <AppInput
                        label="Data início *"
                        placeholder="DD/MM/AAAA"
                        value={field.value}
                        onChangeText={(t) => field.onChange(maskDate(t))}
                        keyboardType="numeric"
                      />
                    )}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="end_date"
                    render={({ field }) => (
                      <AppInput
                        label="Data fim *"
                        placeholder="DD/MM/AAAA"
                        value={field.value}
                        onChangeText={(t) => field.onChange(maskDate(t))}
                        keyboardType="numeric"
                      />
                    )}
                  />
                </View>
              </View>
            )}
          </Card>

          {/* ── Configurações ─────────────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <SectionTitle>Configurações</SectionTitle>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="time_limit_minutes"
                  render={({ field }) => (
                    <AppInput
                      label="Tempo (min)"
                      placeholder="Sem limite"
                      value={field.value}
                      onChangeText={field.onChange}
                      keyboardType="numeric"
                    />
                  )}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="allowed_attempts"
                  render={({ field }) => (
                    <AppInput
                      label="Tentativas"
                      placeholder="Ilimitadas"
                      value={field.value}
                      onChangeText={field.onChange}
                      keyboardType="numeric"
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="max_participants"
              render={({ field }) => (
                <AppInput
                  label="Máx. participantes"
                  placeholder="Sem limite"
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="numeric"
                />
              )}
            />

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>
                Modalidade de pontuação
              </Text>
              <TogglePair
                value={scoringMode}
                onChange={setScoringMode}
                options={[
                  { value: 'standard', label: '+1 por acerto' },
                  { value: 'negative', label: '−1 por erro' },
                ]}
              />
            </View>

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>
                Visibilidade
              </Text>
              <TogglePair
                value={visibility}
                onChange={setVisibility}
                options={[
                  { value: 'public', label: 'Público', icon: Globe },
                  { value: 'private', label: 'Privado', icon: Lock },
                ]}
              />
            </View>
          </Card>

          {/* ── Critérios de Desempate ────────────────────────────────────── */}
          <Card style={{ gap: 12, marginBottom: 14 }}>
            <View>
              <SectionTitle>Critérios de Desempate</SectionTitle>
              <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 4 }}>
                Ordem de desempate aplicada no ranking (opcional)
              </Text>
            </View>

            {TIEBREAK_OPTIONS.map((opt) => {
              const selected = tiebreak.includes(opt.value);
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => toggleTiebreak(opt.value)}
                  activeOpacity={0.7}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primary + '08' : 'transparent',
                  }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 5,
                      borderWidth: 2,
                      borderColor: selected ? colors.primary : colors.border,
                      backgroundColor: selected ? colors.primary : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {selected && <Check size={12} color="white" strokeWidth={3} />}
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      color: selected ? colors.foreground : colors.mutedForeground,
                      fontWeight: selected ? '600' : '400',
                    }}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </Card>

          {/* ── Localidades e Vagas ───────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <View>
              <SectionTitle>Localidades e Vagas</SectionTitle>
              <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 4 }}>
                Defina as localidades com vagas do concurso (opcional)
              </Text>
            </View>

            <AppSelect
              label="Estado"
              options={[{ label: 'Nacional (sem estado)', value: '' }, ...ESTADOS]}
              value={localState}
              onChange={setLocalState}
              placeholder="Nacional (sem estado)"
            />

            {localState !== '' && (
              <AppInput
                label="Município"
                placeholder="Opcional — deixe em branco para estadual"
                value={localCity}
                onChangeText={setLocalCity}
              />
            )}

            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
              <View style={{ flex: 1 }}>
                <AppInput
                  label="Vagas imediatas"
                  placeholder="0"
                  value={localImmediate}
                  onChangeText={setLocalImmediate}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppInput
                  label="Vagas reserva"
                  placeholder="0"
                  value={localReserve}
                  onChangeText={setLocalReserve}
                  keyboardType="numeric"
                />
              </View>
              <TouchableOpacity
                onPress={addLocality}
                activeOpacity={0.8}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 2,
                }}
                accessibilityRole="button"
                accessibilityLabel="Adicionar localidade"
              >
                <Plus size={20} color="white" />
              </TouchableOpacity>
            </View>

            {localities.length > 0 ? (
              <View style={{ gap: 8 }}>
                {localities.map((loc, idx) => (
                  <View
                    key={idx}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: colors.muted,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      gap: 10,
                    }}
                  >
                    <MapPin size={16} color={colors.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground }}>
                        {localityLabel(loc)}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                        {loc.immediate_vacancies ?? 0} imediatas · {loc.reserve_vacancies ?? 0}{' '}
                        reserva
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setLocalities((prev) => prev.filter((_, i) => i !== idx))}
                      hitSlop={10}
                      accessibilityLabel={'Remover localidade ' + localityLabel(loc)}
                    >
                      <X size={16} color={colors.mutedForeground} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: 12, gap: 4 }}>
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                  Nenhuma localidade adicionada
                </Text>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                  Preencha acima e clique no +
                </Text>
              </View>
            )}
          </Card>

          {/* ── Disciplinas e Questões ────────────────────────────────────── */}
          <Card style={{ gap: 14, marginBottom: 20 }}>
            <SectionTitle>Disciplinas e Questões *</SectionTitle>

            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
              <View style={{ flex: 1 }}>
                <AppSelect
                  label="Disciplina"
                  options={disciplineOptions}
                  value={selectedDiscipline}
                  onChange={setSelectedDiscipline}
                  placeholder="Selecione..."
                />
              </View>
              <View style={{ width: 68 }}>
                <AppInput
                  label="Qtd."
                  value={questionCount}
                  onChangeText={setQuestionCount}
                  keyboardType="numeric"
                />
              </View>
              <TouchableOpacity
                onPress={addDiscipline}
                activeOpacity={0.8}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 2,
                }}
                accessibilityRole="button"
                accessibilityLabel="Adicionar disciplina"
              >
                <Plus size={20} color="white" />
              </TouchableOpacity>
            </View>

            {disciplines.length > 0 ? (
              <View style={{ gap: 8 }}>
                {disciplines.map((d, idx) => (
                  <View
                    key={d.discipline_id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: colors.muted,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: colors.primary,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '800', color: 'white' }}>
                        {d.question_count}
                      </Text>
                    </View>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 13,
                        fontWeight: '600',
                        color: colors.foreground,
                      }}
                    >
                      {d.discipline_name}
                    </Text>
                    <Pressable
                      onPress={() => setDisciplines((prev) => prev.filter((_, i) => i !== idx))}
                      hitSlop={10}
                      accessibilityLabel={'Remover ' + d.discipline_name}
                    >
                      <X size={16} color={colors.mutedForeground} />
                    </Pressable>
                  </View>
                ))}
                <Text style={{ fontSize: 12, color: colors.mutedForeground, textAlign: 'right' }}>
                  Total: {disciplines.reduce((s, d) => s + d.question_count, 0)} questões
                </Text>
              </View>
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: 16, gap: 4 }}>
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                  Nenhuma disciplina adicionada
                </Text>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                  Selecione acima e clique no +
                </Text>
              </View>
            )}
          </Card>

          <AppButton onPress={handleSubmit(onSubmit)} loading={createMutation.isPending} size="lg">
            Criar Simulado
          </AppButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
