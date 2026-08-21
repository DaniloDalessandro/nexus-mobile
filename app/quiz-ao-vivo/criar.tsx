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
import { router } from 'expo-router';
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { CatalogAPI } from '@/api/catalog';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { LiveQuizCreatePayload } from '@/types/liveQuiz';
import { toastError, toastSuccess } from '@/components/ui/Toast';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

interface DisciplineSelection {
  id: string;
  name: string;
  question_count: number;
}

export default function CriarLiveQuizScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  // Form state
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

  const { data: disciplines, isLoading: loadingDisc } = useQuery({
    queryKey: ['disciplines-active'],
    queryFn: () => CatalogAPI.disciplines(false),
  });

  const createMutation = useMutation({
    mutationFn: (payload: LiveQuizCreatePayload) => LiveQuizAPI.create(payload),
    onSuccess: (quiz) => {
      toastSuccess('Quiz criado!', 'Compartilhe o PIN com os participantes.');
      router.replace(`/quiz-ao-vivo/${quiz.id}/sala` as any);
    },
    onError: (err: any) => toastError('Erro ao criar', err.message),
  });

  const toggleDiscipline = (id: string, name: string) => {
    setSelectedDisciplines((prev) => {
      const exists = prev.find((d) => d.id === id);
      if (exists) return prev.filter((d) => d.id !== id);
      return [...prev, { id, name, question_count: 5 }];
    });
  };

  const updateCount = (id: string, delta: number) => {
    setSelectedDisciplines((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, question_count: Math.max(1, Math.min(50, d.question_count + delta)) }
          : d,
      ),
    );
  };

  const handleCreate = () => {
    if (!name.trim()) {
      toastError('Nome obrigatório', 'Informe um nome para o quiz.');
      return;
    }
    if (selectedDisciplines.length === 0) {
      toastError('Disciplinas', 'Selecione ao menos uma disciplina.');
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View style={{ paddingTop: insets.top + 12, paddingBottom: 20, paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginBottom: 14 }}
          >
            <ArrowLeft size={22} color="#fff" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff' }}>Criar Quiz ao Vivo</Text>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
            Configure e convide participantes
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
            placeholder="Ex: Simulado Direito Constitucional"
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
            <View style={{ gap: 6, marginTop: 8 }}>
              {loadingDisc ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                disciplines?.map((d) => {
                  const sel = selectedDisciplines.find((s) => s.id === d.id);
                  return (
                    <View
                      key={d.id}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
                    >
                      <TouchableOpacity
                        onPress={() => toggleDiscipline(d.id, d.name)}
                        style={[
                          styles.discChip,
                          {
                            flex: 1,
                            backgroundColor: sel ? colors.primary + '18' : colors.muted,
                            borderColor: sel ? colors.primary : 'transparent',
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 13,
                            fontWeight: sel ? '700' : '500',
                            color: sel ? colors.primary : colors.foreground,
                          }}
                          numberOfLines={1}
                        >
                          {d.name}
                        </Text>
                      </TouchableOpacity>
                      {sel && (
                        <View style={styles.countRow}>
                          <TouchableOpacity
                            onPress={() => updateCount(d.id, -1)}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Minus size={16} color={colors.primary} strokeWidth={2.5} />
                          </TouchableOpacity>
                          <Text style={[styles.countText, { color: colors.foreground }]}>
                            {sel.question_count}
                          </Text>
                          <TouchableOpacity
                            onPress={() => updateCount(d.id, 1)}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Plus size={16} color={colors.primary} strokeWidth={2.5} />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })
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

          {/* Tempo por questão */}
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

          {/* Max participantes */}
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

          {/* Modo de avanço */}
          <View style={styles.configRow}>
            <Text style={[styles.configLabel, { color: colors.foreground }]}>Modo de avanço</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['timed', 'first_to_answer'] as const).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  onPress={() => setAdvanceMode(mode)}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: advanceMode === mode ? colors.primary : colors.muted,
                    },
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

          {/* Toggles */}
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

      {/* Bottom CTA */}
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
          onPress={handleCreate}
          disabled={createMutation.isPending}
          activeOpacity={0.82}
          style={[
            styles.createBtn,
            { backgroundColor: colors.primary, opacity: createMutation.isPending ? 0.7 : 1 },
          ]}
        >
          {createMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createBtnText}>Criar e abrir sala</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCardTitle: { fontSize: 15, fontWeight: '800' },
  discChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  modeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  createBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
