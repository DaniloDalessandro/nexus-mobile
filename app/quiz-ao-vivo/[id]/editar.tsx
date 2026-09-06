import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, ChevronDown, ChevronUp, Minus, Plus, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { CatalogAPI } from '@/api/catalog';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { Discipline } from '@/types/catalog';
import { toastError, toastSuccess } from '@/components/ui/Toast';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

const DISC_ITEM_HEIGHT = 48;
const MAX_VISIBLE_DISCIPLINES = 5;

interface DisciplineSelection {
  id: string;
  name: string;
  question_count: number;
  available: number;
}

export default function EditarLiveQuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [advanceMode, setAdvanceMode] = useState<'timed' | 'first_to_answer'>('timed');
  const [maxParticipants, setMaxParticipants] = useState(50);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [showPartialRanking, setShowPartialRanking] = useState(true);
  const [creatorParticipates, setCreatorParticipates] = useState(true);
  const [selectedDisciplines, setSelectedDisciplines] = useState<DisciplineSelection[]>([]);
  const [showDisciplines, setShowDisciplines] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const { data: quizDetail, isLoading: loadingQuiz } = useQuery({
    queryKey: ['live-quiz-detail', id],
    queryFn: () => LiveQuizAPI.detail(id!),
    enabled: !!id,
  });

  const { data: disciplines, isLoading: loadingDisc } = useQuery({
    queryKey: ['disciplines-active'],
    queryFn: () => CatalogAPI.disciplines(false),
  });

  // Initialize form from quiz detail (one-shot, guarded by `initialized`)
  useEffect(() => {
    if (!quizDetail || !disciplines || initialized) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(quizDetail.name);
    setDescription(quizDetail.description ?? '');
    setTimePerQuestion(quizDetail.time_per_question);
    setAdvanceMode(quizDetail.advance_mode);
    setMaxParticipants(quizDetail.max_participants);
    setShuffleQuestions(quizDetail.shuffle_questions);
    setShuffleOptions(quizDetail.shuffle_options);
    setShowPartialRanking(quizDetail.show_partial_ranking);
    setCreatorParticipates(quizDetail.creator_participates);

    // Map quiz disciplines to selections (default 10 per discipline since API doesn't return per-discipline count)
    const discMap = new Map(disciplines.map((d) => [d.id, d]));
    const sel: DisciplineSelection[] = quizDetail.disciplines
      .map((d) => {
        const full = discMap.get(d.id);
        return full
          ? {
              id: d.id,
              name: d.name,
              question_count: 10,
              available: full.question_count,
            }
          : null;
      })
      .filter(Boolean) as DisciplineSelection[];
    setSelectedDisciplines(sel);
    setInitialized(true);
  }, [quizDetail, disciplines, initialized]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) => LiveQuizAPI.update(id!, payload),
    onSuccess: () => {
      toastSuccess('Quiz atualizado!');
      router.back();
    },
    onError: (err: any) => toastError('Erro ao salvar', err.message),
  });

  const totalQuestions = selectedDisciplines.reduce((sum, d) => sum + d.question_count, 0);

  const toggleDiscipline = (disc: Discipline) => {
    setSelectedDisciplines((prev) => {
      const exists = prev.find((d) => d.id === disc.id);
      if (exists) return prev.filter((d) => d.id !== disc.id);
      return [
        ...prev,
        {
          id: disc.id,
          name: disc.name,
          question_count: Math.min(1, disc.question_count),
          available: disc.question_count,
        },
      ];
    });
  };

  const updateCount = (id: string, delta: number) => {
    setSelectedDisciplines((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const next = d.question_count + delta;
        if (next < 1 || next > d.available) return d;
        return { ...d, question_count: next };
      }),
    );
  };

  const setCountDirect = (id: string, value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, ''), 10);
    setSelectedDisciplines((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        if (isNaN(num) || num < 1) return { ...d, question_count: 1 };
        if (num > d.available) return { ...d, question_count: d.available };
        return { ...d, question_count: num };
      }),
    );
  };

  const removeDiscipline = (id: string) => {
    setSelectedDisciplines((prev) => prev.filter((d) => d.id !== id));
  };

  const handleSave = () => {
    if (!name.trim()) {
      toastError('Nome obrigatório', 'Informe um nome para o quiz.');
      return;
    }
    if (selectedDisciplines.length === 0) {
      toastError('Disciplinas', 'Selecione ao menos uma disciplina.');
      return;
    }
    for (const d of selectedDisciplines) {
      if (d.question_count < 1) {
        toastError('Quantidade inválida', `${d.name} deve ter ao menos 1 questão.`);
        return;
      }
      if (d.question_count > d.available) {
        toastError(
          'Quantidade excede disponível',
          `${d.name} possui apenas ${d.available} questões.`,
        );
        return;
      }
    }

    updateMutation.mutate({
      name: name.trim(),
      description: description.trim() || '',
      disciplines: selectedDisciplines.map((d) => ({ id: d.id, question_count: d.question_count })),
      time_per_question: timePerQuestion,
      advance_mode: advanceMode,
      max_participants: maxParticipants,
      shuffle_questions: shuffleQuestions,
      shuffle_options: shuffleOptions,
      show_partial_ranking: showPartialRanking,
      creator_participates: creatorParticipates,
    });
  };

  const availableDiscs = (disciplines ?? []).filter(
    (d) => !selectedDisciplines.find((s) => s.id === d.id),
  );
  const listHeight = Math.min(availableDiscs.length, MAX_VISIBLE_DISCIPLINES) * DISC_ITEM_HEIGHT;

  if (loadingQuiz || !initialized) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#4338ca" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View style={{ paddingTop: insets.top + 12, paddingBottom: 20, paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginBottom: 14 }}
          >
            <ArrowLeft size={22} color="#fff" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff' }}>Editar Quiz</Text>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
            Apenas rascunhos podem ser editados
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Nome */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Nome do quiz *</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="Nome do quiz"
            placeholderTextColor={colors.mutedForeground}
            maxLength={200}
          />
        </View>

        {/* Descrição */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Descrição (opcional)</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="Descreva o objetivo do quiz..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            maxLength={500}
          />
        </View>

        {/* Disciplinas */}
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <TouchableOpacity
            style={styles.sectionCardHeader}
            onPress={() => setShowDisciplines((v) => !v)}
          >
            <Text style={[styles.sectionCardTitle, { color: colors.foreground }]}>
              Disciplinas *{' '}
              {selectedDisciplines.length > 0 && (
                <Text style={{ color: colors.primary }}>({selectedDisciplines.length})</Text>
              )}
            </Text>
            {showDisciplines ? (
              <ChevronUp size={18} color={colors.mutedForeground} />
            ) : (
              <ChevronDown size={18} color={colors.mutedForeground} />
            )}
          </TouchableOpacity>

          {showDisciplines && (
            <View style={{ gap: 12, marginTop: 12 }}>
              {selectedDisciplines.length > 0 && (
                <View style={{ gap: 6 }}>
                  <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>
                    Selecionadas
                  </Text>
                  {selectedDisciplines.map((d) => (
                    <View
                      key={d.id}
                      style={[
                        styles.selectedRow,
                        {
                          backgroundColor: colors.primary + '10',
                          borderColor: colors.primary + '30',
                        },
                      ]}
                    >
                      <Text
                        style={[styles.selectedName, { color: colors.foreground }]}
                        numberOfLines={1}
                      >
                        {d.name}
                      </Text>
                      <View style={styles.countRow}>
                        <TouchableOpacity
                          onPress={() => updateCount(d.id, -1)}
                          disabled={d.question_count <= 1}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Minus
                            size={15}
                            color={d.question_count <= 1 ? colors.mutedForeground : colors.primary}
                            strokeWidth={2.5}
                          />
                        </TouchableOpacity>
                        <TextInput
                          style={[
                            styles.countInput,
                            { color: colors.foreground, borderColor: colors.border },
                          ]}
                          value={String(d.question_count)}
                          onChangeText={(v) => setCountDirect(d.id, v)}
                          keyboardType="number-pad"
                          maxLength={3}
                          selectTextOnFocus
                        />
                        <TouchableOpacity
                          onPress={() => updateCount(d.id, 1)}
                          disabled={d.question_count >= d.available}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Plus
                            size={15}
                            color={
                              d.question_count >= d.available
                                ? colors.mutedForeground
                                : colors.primary
                            }
                            strokeWidth={2.5}
                          />
                        </TouchableOpacity>
                      </View>
                      <Text style={[styles.availableText, { color: colors.mutedForeground }]}>
                        /{d.available}
                      </Text>
                      <TouchableOpacity
                        onPress={() => removeDiscipline(d.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <X size={16} color={colors.mutedForeground} strokeWidth={2.5} />
                      </TouchableOpacity>
                    </View>
                  ))}

                  <View
                    style={[styles.totalRow, { backgroundColor: colors.muted, borderRadius: 10 }]}
                  >
                    <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>
                      Total de questões
                    </Text>
                    <Text style={[styles.totalValue, { color: colors.primary }]}>
                      {totalQuestions}
                    </Text>
                  </View>
                </View>
              )}

              {availableDiscs.length > 0 && (
                <View>
                  <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>
                    Disponíveis
                  </Text>
                  {loadingDisc ? (
                    <ActivityIndicator color={colors.primary} style={{ marginTop: 8 }} />
                  ) : (
                    <View
                      style={[
                        styles.availableList,
                        { borderColor: colors.border, height: listHeight || DISC_ITEM_HEIGHT },
                      ]}
                    >
                      <ScrollView
                        nestedScrollEnabled
                        showsVerticalScrollIndicator={
                          availableDiscs.length > MAX_VISIBLE_DISCIPLINES
                        }
                      >
                        {availableDiscs.map((d) => (
                          <TouchableOpacity
                            key={d.id}
                            onPress={() => toggleDiscipline(d)}
                            style={[styles.availableItem, { borderBottomColor: colors.border }]}
                          >
                            <Text
                              style={[styles.availableItemName, { color: colors.foreground }]}
                              numberOfLines={1}
                            >
                              {d.name}
                            </Text>
                            <Text
                              style={[styles.availableItemCount, { color: colors.mutedForeground }]}
                            >
                              {d.question_count} questões
                            </Text>
                            <Plus size={14} color={colors.primary} strokeWidth={2.5} />
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Configurações */}
        <View
          style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.sectionCardTitle, { color: colors.foreground, marginBottom: 12 }]}>
            Configurações
          </Text>

          <View style={styles.configRow}>
            <Text style={[styles.configLabel, { color: colors.foreground }]}>
              Tempo por questão
            </Text>
            <View style={styles.countRow}>
              <TouchableOpacity
                onPress={() => setTimePerQuestion((v) => Math.max(10, v - 5))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Minus size={18} color={colors.primary} strokeWidth={2.5} />
              </TouchableOpacity>
              <Text
                style={[
                  styles.countText,
                  { color: colors.foreground, minWidth: 50, textAlign: 'center' },
                ]}
              >
                {timePerQuestion}s
              </Text>
              <TouchableOpacity
                onPress={() => setTimePerQuestion((v) => Math.min(120, v + 5))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Plus size={18} color={colors.primary} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.configRow}>
            <Text style={[styles.configLabel, { color: colors.foreground }]}>
              Máx. participantes
            </Text>
            <View style={styles.countRow}>
              <TouchableOpacity
                onPress={() => setMaxParticipants((v) => Math.max(2, v - 10))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Minus size={18} color={colors.primary} strokeWidth={2.5} />
              </TouchableOpacity>
              <Text
                style={[
                  styles.countText,
                  { color: colors.foreground, minWidth: 50, textAlign: 'center' },
                ]}
              >
                {maxParticipants}
              </Text>
              <TouchableOpacity
                onPress={() => setMaxParticipants((v) => Math.min(500, v + 10))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Plus size={18} color={colors.primary} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.configRow}>
            <Text style={[styles.configLabel, { color: colors.foreground }]}>Modo de avanço</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['timed', 'first_to_answer'] as const).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  onPress={() => setAdvanceMode(mode)}
                  style={[
                    styles.modeBtn,
                    { backgroundColor: advanceMode === mode ? colors.primary : colors.muted },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: advanceMode === mode ? '#fff' : colors.mutedForeground,
                    }}
                  >
                    {mode === 'timed' ? 'Tempo' : '1º a resp.'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {[
            { label: 'Embaralhar questões', value: shuffleQuestions, set: setShuffleQuestions },
            { label: 'Embaralhar alternativas', value: shuffleOptions, set: setShuffleOptions },
            {
              label: 'Ranking parcial após cada questão',
              value: showPartialRanking,
              set: setShowPartialRanking,
            },
            {
              label: 'Criador participa como jogador',
              value: creatorParticipates,
              set: setCreatorParticipates,
            },
          ].map(({ label, value, set }) => (
            <View key={label} style={styles.configRow}>
              <Text style={[styles.configLabel, { color: colors.foreground, flex: 1 }]}>
                {label}
              </Text>
              <Switch
                value={value}
                onValueChange={set}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleSave}
          disabled={updateMutation.isPending}
          activeOpacity={0.82}
          style={[
            styles.createBtn,
            { backgroundColor: colors.primary, opacity: updateMutation.isPending ? 0.7 : 1 },
          ]}
        >
          {updateMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createBtnText}>Salvar alterações</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  subLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  sectionCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCardTitle: { fontSize: 15, fontWeight: '800' },
  selectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  selectedName: { flex: 1, fontSize: 13, fontWeight: '600' },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countInput: {
    width: 44,
    height: 32,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
  },
  availableText: { fontSize: 12 },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  totalLabel: { fontSize: 13, fontWeight: '600' },
  totalValue: { fontSize: 16, fontWeight: '900' },
  availableList: { borderWidth: 1, borderRadius: 10, overflow: 'hidden' },
  availableItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  availableItemName: { flex: 1, fontSize: 13, fontWeight: '600' },
  availableItemCount: { fontSize: 11 },
  countText: { fontSize: 15, fontWeight: '700' },
  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  configLabel: { fontSize: 14, fontWeight: '600' },
  modeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  bottomBar: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 12 },
  createBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
