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
import { Plus, X, Brain, Globe, Lock } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppSelect } from '@/components/ui/AppSelect';
import { Card } from '@/components/ui/Card';
import { SimuladosAPI } from '@/api/simulados';
import { CatalogAPI } from '@/api/catalog';
import { useColorScheme } from '@/hooks/useColorScheme';
import { QuizCreatePayload } from '@/types/quiz';
import { toastSuccess, toastError } from '@/components/ui/Toast';

export default function CriarSimuladoScreen() {
  const { colors } = useColorScheme();
  const [disciplines, setDisciplines] = useState<
    { discipline_id: string; discipline_name: string; question_count: number }[]
  >([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [questionCount, setQuestionCount] = useState('10');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      nature: '',
      banca: '',
      cargo: '',
      orgao: '',
      time_limit_minutes: '',
      allowed_attempts: '',
    },
  });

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
    label: `${b.name}${b.sigla ? ` (${b.sigla})` : ''}`,
    value: b.id,
  }));
  const disciplineOptions = (disciplineList ?? []).map((d) => ({ label: d.name, value: d.id }));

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

  const createMutation = useMutation({
    mutationFn: (data: QuizCreatePayload) => SimuladosAPI.create(data),
    onSuccess: (quiz) => {
      toastSuccess('Simulado criado!');
      router.replace(`/simulados/${quiz.id}/informacoes` as any);
    },
    onError: (err: any) => toastError('Erro ao criar', err.message),
  });

  const onSubmit = (data: any) => {
    if (!data.title?.trim()) {
      toastError('Campo obrigatório', 'Informe o título');
      return;
    }
    if (!data.nature) {
      toastError('Campo obrigatório', 'Selecione a natureza');
      return;
    }
    if (disciplines.length === 0) {
      toastError('Campo obrigatório', 'Adicione ao menos uma disciplina');
      return;
    }

    createMutation.mutate({
      title: data.title.trim(),
      nature: data.nature,
      banca: data.banca || undefined,
      cargo: data.cargo?.trim() || 'Não informado',
      orgao: data.orgao?.trim() || undefined,
      visibility,
      is_indeterminate: true,
      start_date: null,
      end_date: null,
      time_limit_minutes: data.time_limit_minutes ? Number(data.time_limit_minutes) : null,
      allowed_attempts: data.allowed_attempts ? Number(data.allowed_attempts) : null,
      scoring_mode: 'standard',
      disciplines,
      localities: [],
    });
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
            onPress={() => router.push('/simulados/criar-ia' as any)}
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

          {/* Identificação */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
              }}
            >
              Identificação
            </Text>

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

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="cargo"
                  render={({ field }) => (
                    <AppInput
                      label="Cargo"
                      placeholder="Ex: Analista"
                      value={field.value}
                      onChangeText={field.onChange}
                    />
                  )}
                />
              </View>
              <View style={{ flex: 1 }}>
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
              </View>
            </View>
          </Card>

          {/* Classificação */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
              }}
            >
              Classificação
            </Text>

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

          {/* Configurações */}
          <Card style={{ gap: 14, marginBottom: 14 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
              }}
            >
              Configurações
            </Text>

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

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>
                Visibilidade
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setVisibility('public')}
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
                    borderColor: visibility === 'public' ? colors.primary : colors.border,
                    backgroundColor:
                      visibility === 'public' ? `${colors.primary}10` : colors.background,
                  }}
                >
                  <Globe
                    size={15}
                    color={visibility === 'public' ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: visibility === 'public' ? colors.primary : colors.mutedForeground,
                    }}
                  >
                    Público
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setVisibility('private')}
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
                    borderColor: visibility === 'private' ? colors.primary : colors.border,
                    backgroundColor:
                      visibility === 'private' ? `${colors.primary}10` : colors.background,
                  }}
                >
                  <Lock
                    size={15}
                    color={visibility === 'private' ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: visibility === 'private' ? colors.primary : colors.mutedForeground,
                    }}
                  >
                    Privado
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>

          {/* Disciplinas */}
          <Card style={{ gap: 14, marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
              }}
            >
              Disciplinas e Questões *
            </Text>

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
                      style={{ flex: 1, fontSize: 13, fontWeight: '600', color: colors.foreground }}
                    >
                      {d.discipline_name}
                    </Text>
                    <Pressable
                      onPress={() => setDisciplines((prev) => prev.filter((_, i) => i !== idx))}
                      hitSlop={10}
                      accessibilityLabel={`Remover ${d.discipline_name}`}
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
