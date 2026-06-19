import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { SimuladosAPI } from '@/api/simulados';
import { CatalogAPI } from '@/api/catalog';
import { useColorScheme } from '@/hooks/useColorScheme';
import { QuizCreatePayload } from '@/types/quiz';
import { toastSuccess, toastError } from '@/components/ui/Toast';

export default function CriarSimuladoScreen() {
  const { colors } = useColorScheme();
  const [disciplines, setDisciplines] = useState<{ discipline_id: string; discipline_name: string; question_count: number }[]>([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [questionCount, setQuestionCount] = useState('10');

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { title: '', description: '', nature: '', banca: '', cargo: '', orgao: '' },
  });

  const { data: natures } = useQuery({ queryKey: ['natures'], queryFn: () => CatalogAPI.natures() });
  const { data: bancas } = useQuery({ queryKey: ['bancas'], queryFn: () => CatalogAPI.bancas() });
  const { data: disciplineList } = useQuery({ queryKey: ['disciplines'], queryFn: () => CatalogAPI.disciplines() });

  const natureOptions = (natures ?? []).map((n) => ({ label: n.name, value: n.id }));
  const bancaOptions = (bancas ?? []).map((b) => ({ label: `${b.name}${b.sigla ? ` (${b.sigla})` : ''}`, value: b.id }));
  const disciplineOptions = (disciplineList ?? []).map((d) => ({ label: d.name, value: d.id }));

  const addDiscipline = () => {
    if (!selectedDiscipline) return;
    const disc = disciplineList?.find((d) => d.id === selectedDiscipline);
    if (!disc || disciplines.some((d) => d.discipline_id === disc.id)) return;
    setDisciplines((prev) => [...prev, { discipline_id: disc.id, discipline_name: disc.name, question_count: Number(questionCount) || 10 }]);
    setSelectedDiscipline('');
    setQuestionCount('10');
  };

  const createMutation = useMutation({
    mutationFn: (data: QuizCreatePayload) => SimuladosAPI.create(data),
    onSuccess: (quiz) => { toastSuccess('Criado!'); router.replace(`/simulados/${quiz.id}/informacoes` as any); },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const onSubmit = (data: any) => {
    if (!data.title?.trim()) { toastError('Título obrigatório'); return; }
    if (!data.nature) { toastError('Selecione a natureza'); return; }
    if (disciplines.length === 0) { toastError('Adicione ao menos uma disciplina'); return; }

    createMutation.mutate({
      title: data.title,
      description: data.description || undefined,
      nature: data.nature,
      banca: data.banca || undefined,
      cargo: data.cargo || 'Não informado',
      orgao: data.orgao || undefined,
      visibility: 'public',
      is_indeterminate: true,
      start_date: null,
      end_date: null,
      time_limit_minutes: null,
      allowed_attempts: null,
      scoring_mode: 'standard',
      disciplines,
      localities: [],
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title="Criar Simulado" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={{ gap: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 2 }}>Informações básicas</Text>

          <Controller control={control} name="title" rules={{ required: true }}
            render={({ field }) => (
              <Input label="Título *" placeholder="Ex: Simulado TRT 2025" value={field.value} onChangeText={field.onChange} error={errors.title?.message} />
            )}
          />

          <Controller control={control} name="cargo"
            render={({ field }) => (
              <Input label="Cargo" placeholder="Ex: Analista Judiciário" value={field.value} onChangeText={field.onChange} />
            )}
          />

          <Controller control={control} name="description"
            render={({ field }) => (
              <Input label="Descrição" placeholder="Breve descrição do simulado" value={field.value} onChangeText={field.onChange} multiline />
            )}
          />

          <Controller control={control} name="nature"
            render={({ field }) => (
              <Select label="Natureza *" options={natureOptions} value={field.value} onChange={field.onChange} placeholder="Selecione" error={errors.nature?.message} />
            )}
          />

          <Controller control={control} name="banca"
            render={({ field }) => (
              <Select label="Banca" options={bancaOptions} value={field.value} onChange={field.onChange} placeholder="Opcional" />
            )}
          />
        </Card>

        <Card style={{ gap: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 2 }}>Disciplinas e questões</Text>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}>
              <Select options={disciplineOptions} value={selectedDiscipline} onChange={setSelectedDiscipline} placeholder="Disciplina" />
            </View>
            <View style={{ width: 70 }}>
              <Input label="Qtd" value={questionCount} onChangeText={setQuestionCount} keyboardType="numeric" />
            </View>
            <Pressable
              onPress={addDiscipline}
              style={{ backgroundColor: colors.primary, borderRadius: 10, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}
              accessibilityRole="button" accessibilityLabel="Adicionar disciplina"
            >
              <Plus size={20} color="white" />
            </Pressable>
          </View>

          {disciplines.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {disciplines.map((d) => (
                <View key={d.discipline_id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.muted, borderRadius: 20, paddingLeft: 12, paddingRight: 6, paddingVertical: 6, gap: 6 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground }}>{d.discipline_name}</Text>
                  <Badge variant="secondary">{String(d.question_count)}</Badge>
                  <Pressable onPress={() => setDisciplines((prev) => prev.filter((x) => x.discipline_id !== d.discipline_id))} hitSlop={8} accessibilityLabel={`Remover ${d.discipline_name}`}>
                    <X size={14} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', paddingVertical: 12 }}>Adicione ao menos uma disciplina</Text>
          )}
        </Card>

        <Button onPress={handleSubmit(onSubmit)} loading={createMutation.isPending} size="lg">
          Criar Simulado
        </Button>
      </ScrollView>
    </View>
  );
}
