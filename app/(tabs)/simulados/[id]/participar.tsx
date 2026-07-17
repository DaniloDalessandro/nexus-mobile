import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  BackHandler,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Image as ExpoImage } from 'expo-image';
import { X, Clock, BookOpen, ChevronLeft, ChevronRight, Flag } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ParticipationAPI } from '@/api/participation';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { secondsToTimer } from '@/utils/date';
import { QuestionPlay } from '@/types/question';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function ParticiparScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [participationId, setParticipationId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionPlay[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [finishing, setFinishing] = useState(false);

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const startMutation = useMutation({
    mutationFn: () => ParticipationAPI.start(id!),
    onSuccess: (data) => {
      setParticipationId(data.participation_id);
      setQuestions(data.questions);
    },
    onError: (err: any) => toastError('Erro ao iniciar', err.message),
  });

  useEffect(() => {
    startMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (quiz?.time_limit_minutes) {
      setTimeRemaining(quiz.time_limit_minutes * 60);
    }
  }, [quiz?.time_limit_minutes]);

  useEffect(() => {
    if (timeRemaining === null || !participationId) return;
    if (timeRemaining <= 0) {
      handleFinishRef.current();
      return;
    }
    const t = setTimeout(() => setTimeRemaining((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [timeRemaining, participationId]);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert(
        'Sair da prova?',
        'Seu progresso será mantido mas o timer continuará correndo.',
        [
          { text: 'Continuar', style: 'cancel' },
          { text: 'Sair', style: 'destructive', onPress: () => router.back() },
        ],
      );
      return true;
    });
    return () => handler.remove();
  }, []);

  const handleSelect = async (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    if (!participationId) return;
    try {
      await ParticipationAPI.answer(id!, participationId, questionId, optionId);
    } catch (err: any) {
      toastError('Erro ao salvar resposta', err.message);
    }
  };

  const handleFinish = async () => {
    if (!participationId || finishing) return;
    setFinishing(true);
    try {
      const result = await ParticipationAPI.finish(id!, participationId);
      toastSuccess('Prova finalizada', `${result.percentage.toFixed(0)}% de acerto`);
      router.replace({
        pathname: `/simulados/${id}/gabarito/${participationId}` as any,
      } as any);
    } catch (err: any) {
      toastError('Erro ao finalizar', err.message);
      setFinishing(false);
    }
  };

  const handleFinishRef = useRef(handleFinish);
  handleFinishRef.current = handleFinish;

  const handleFinishPress = () => {
    const total = questions.length;
    const answered = Object.keys(answers).length;
    Alert.alert(
      'Finalizar prova?',
      `Você respondeu ${answered} de ${total} questões.`,
      [
        { text: 'Continuar', style: 'cancel' },
        { text: 'Finalizar', onPress: handleFinish },
      ],
    );
  };

  if (startMutation.isPending || questions.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 14 }}
        >
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>Carregando prova...</Text>
        </LinearGradient>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: `${colors.primary}18`, alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={32} color={colors.primary} />
          </View>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.mutedForeground, fontSize: 15, fontWeight: '500' }}>
            {startMutation.isError ? 'Erro ao carregar questões.' : 'Carregando questões...'}
          </Text>
        </View>
      </View>
    );
  }

  const current = questions[currentIndex];
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const isLast = currentIndex === total - 1;

  const timerBgColor =
    timeRemaining === null
      ? 'rgba(255,255,255,0.18)'
      : timeRemaining < (quiz?.time_limit_minutes ?? 1) * 60 * 0.1
      ? 'hsl(0, 84%, 50%)'
      : timeRemaining < (quiz?.time_limit_minutes ?? 1) * 60 * 0.25
      ? 'hsl(38, 92%, 46%)'
      : 'rgba(255,255,255,0.18)';

  const sortedOptions = [...current.options].sort((a, b) => a.order_index - b.order_index);
  const hasImage = !!current.image;
  const PRIMARY = 'hsl(260, 100%, 60%)';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 18,
          paddingBottom: 12,
          overflow: 'hidden',
        }}
      >
        {/* Glow */}
        <View
          style={{
            position: 'absolute', top: -80, right: -50,
            width: 200, height: 200,
            backgroundColor: 'rgba(255,255,255,0.16)',
            borderRadius: 100,
          }}
          pointerEvents="none"
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {/* X close button */}
          <Pressable
            onPress={() => Alert.alert('Sair da prova?', 'Seu progresso será mantido.', [
              { text: 'Continuar', style: 'cancel' },
              { text: 'Sair', style: 'destructive', onPress: () => router.back() },
            ])}
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.8 : 1, flexShrink: 0,
            })}
          >
            <X size={18} color="#fff" strokeWidth={2.2} />
          </Pressable>

          {/* Title */}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{ fontSize: 15, fontWeight: '800', color: '#fff', letterSpacing: -0.01 }}
              numberOfLines={1}
            >
              {quiz?.title ?? 'Prova'}
            </Text>
            {(quiz?.cargo || quiz?.banca_sigla) && (
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)', marginTop: 1 }} numberOfLines={1}>
                {quiz?.cargo}{quiz?.banca_sigla ? ` · ${quiz.banca_sigla}` : ''}
              </Text>
            )}
          </View>

          {/* Timer */}
          {timeRemaining !== null ? (
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 6,
              paddingHorizontal: 12, paddingVertical: 8,
              borderRadius: 12, backgroundColor: timerBgColor, flexShrink: 0,
            }}>
              <Clock size={15} color="#fff" strokeWidth={2.2} />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14, fontVariant: ['tabular-nums'] }}>
                {secondsToTimer(timeRemaining)}
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={handleFinishPress}
              disabled={finishing}
              style={({ pressed }) => ({
                paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.18)', flexShrink: 0,
                opacity: pressed || finishing ? 0.7 : 1,
              })}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Finalizar</Text>
            </Pressable>
          )}
        </View>
      </LinearGradient>

      {/* Progress — with image: just bar; without image: bar + dots */}
      <View style={{
        paddingHorizontal: 18,
        paddingTop: hasImage ? 16 : 10,
        paddingBottom: hasImage ? 12 : 8,
        backgroundColor: colors.card,
        borderBottomWidth: 1, borderBottomColor: colors.border,
        flexShrink: 0,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 }}>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
            Questão <Text style={{ color: colors.foreground, fontWeight: '700' }}>{currentIndex + 1}</Text> de {total}
          </Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{answeredCount} respondidas</Text>
        </View>

        {/* Progress bar */}
        <View style={{ height: 7, borderRadius: 99, backgroundColor: colors.muted, overflow: 'hidden', marginBottom: hasImage ? 0 : 14 }}>
          <LinearGradient
            colors={GRAD_BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ height: '100%', borderRadius: 99, width: `${((currentIndex + 1) / total) * 100}%` }}
          />
        </View>

        {/* Question dots — only shown when no image */}
        {!hasImage && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            style={{ marginHorizontal: -18, paddingHorizontal: 18 }}
          >
            {questions.map((q, idx) => {
              const answered = !!answers[q.id];
              const active = idx === currentIndex;
              return (
                <Pressable
                  key={q.id}
                  onPress={() => setCurrentIndex(idx)}
                  style={{
                    width: 34, height: 34, borderRadius: 11,
                    borderWidth: 1.5,
                    borderColor: active ? PRIMARY : answered ? `${colors.primary}55` : colors.border,
                    backgroundColor: active ? PRIMARY : answered ? `${colors.primary}18` : colors.card,
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <Text style={{
                    fontWeight: '700', fontSize: 13,
                    color: active ? '#fff' : answered ? colors.primary : colors.mutedForeground,
                  }}>
                    {idx + 1}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Question area — fills remaining space */}
      {hasImage ? (
        /* WITH IMAGE: discipline + text + image + caption + scrollable options */
        <View style={{ flex: 1, overflow: 'hidden', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 0, flexDirection: 'column' }}>
          {current.discipline_name && (
            <View style={{
              alignSelf: 'flex-start', marginBottom: 12, flexShrink: 0,
              paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99,
              backgroundColor: `${colors.primary}18`,
            }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: colors.primary }}>
                {current.discipline_name}
              </Text>
            </View>
          )}

          <Text style={{
            fontSize: 14, lineHeight: 20, fontWeight: '500',
            color: colors.foreground, marginBottom: 12, flexShrink: 0,
          }}>
            {current.text}
          </Text>

          {/* Image */}
          <View style={{
            flexShrink: 0, width: '100%', height: 130,
            borderRadius: 14, overflow: 'hidden',
            borderWidth: 1.5, borderColor: colors.border,
            backgroundColor: colors.muted, marginBottom: 6,
          }}>
            <ExpoImage
              source={{ uri: current.image! }}
              style={{ width: '100%', height: '100%' }}
              contentFit="contain"
            />
          </View>

          <Text style={{
            flexShrink: 0, fontSize: 10.5, color: colors.mutedForeground,
            marginBottom: 12,
          }}>
            Toque na imagem para ampliar
          </Text>

          {/* Scrollable options */}
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
          >
            {sortedOptions.map((opt, idx) => {
              const selected = answers[current.id] === opt.id;
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => handleSelect(current.id, opt.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => ({
                    flexDirection: 'row', alignItems: 'center', gap: 13,
                    paddingHorizontal: 15, paddingVertical: 15,
                    borderRadius: 14, borderWidth: 1.5,
                    borderColor: selected ? PRIMARY : colors.border,
                    backgroundColor: selected ? `${colors.primary}0D` : colors.card,
                    opacity: pressed ? 0.88 : 1,
                  })}
                >
                  <View style={{
                    width: 30, height: 30, borderRadius: 9, flexShrink: 0,
                    borderWidth: 1.5,
                    borderColor: selected ? 'transparent' : colors.border,
                    backgroundColor: selected ? PRIMARY : colors.muted,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontWeight: '800', fontSize: 14, color: selected ? '#fff' : colors.mutedForeground }}>
                      {letter}
                    </Text>
                  </View>
                  <Text style={{
                    flex: 1, fontSize: 14.5, lineHeight: 20,
                    fontWeight: selected ? '600' : '500',
                    color: selected ? colors.foreground : colors.foreground,
                  }}>
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : (
        /* WITHOUT IMAGE: discipline + text + options that fill remaining space */
        <View style={{ flex: 1, overflow: 'hidden', paddingHorizontal: 18, paddingTop: 14, paddingBottom: 0, flexDirection: 'column' }}>
          {current.discipline_name && (
            <View style={{
              alignSelf: 'flex-start', marginBottom: 8, flexShrink: 0,
              paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99,
              backgroundColor: `${colors.primary}18`,
            }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: colors.primary }}>
                {current.discipline_name}
              </Text>
            </View>
          )}

          <Text style={{
            fontSize: 13.5, lineHeight: 19, fontWeight: '500',
            color: colors.foreground, marginBottom: 10, flexShrink: 0,
          }}>
            {current.text}
          </Text>

          {/* Options expand to fill remaining space */}
          <View style={{ flex: 1, flexDirection: 'column', gap: 6 }}>
            {sortedOptions.map((opt, idx) => {
              const selected = answers[current.id] === opt.id;
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => handleSelect(current.id, opt.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => ({
                    flex: 1,
                    flexDirection: 'row', alignItems: 'center', gap: 10,
                    paddingHorizontal: 12,
                    borderRadius: 11, borderWidth: 1.5,
                    borderColor: selected ? PRIMARY : colors.border,
                    backgroundColor: selected ? `${colors.primary}0D` : colors.card,
                    opacity: pressed ? 0.88 : 1,
                  })}
                >
                  <View style={{
                    width: 24, height: 24, borderRadius: 7, flexShrink: 0,
                    borderWidth: 1.5,
                    borderColor: selected ? 'transparent' : colors.border,
                    backgroundColor: selected ? PRIMARY : colors.muted,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontWeight: '800', fontSize: 12, color: selected ? '#fff' : colors.mutedForeground }}>
                      {letter}
                    </Text>
                  </View>
                  <Text style={{
                    flex: 1, fontSize: 12.5, lineHeight: 17,
                    fontWeight: selected ? 600 : 500,
                    color: colors.foreground,
                  }}>
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* Navigation footer */}
      <View style={{
        flexDirection: 'row', gap: 10,
        paddingHorizontal: 18, paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 8) + 8,
        backgroundColor: colors.card,
        borderTopWidth: 1, borderTopColor: colors.border,
        flexShrink: 0,
      }}>
        <Pressable
          onPress={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          style={({ pressed }) => ({
            flex: 1, height: 42,
            borderWidth: 1.5, borderColor: colors.border,
            borderRadius: 12, backgroundColor: colors.card,
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
            opacity: currentIndex === 0 ? 0.4 : pressed ? 0.8 : 1,
          })}
        >
          <ChevronLeft size={15} color={colors.foreground} strokeWidth={2.2} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground }}>Anterior</Text>
        </Pressable>

        {isLast ? (
          <Pressable
            onPress={handleFinishPress}
            disabled={finishing}
            style={({ pressed }) => ({
              flex: 1.3, height: 42, borderRadius: 12,
              overflow: 'hidden', opacity: pressed || finishing ? 0.85 : 1,
            })}
          >
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
            >
              <Flag size={14} color="#fff" strokeWidth={2} />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>
                {finishing ? 'Finalizando...' : 'Finalizar'}
              </Text>
            </LinearGradient>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            style={({ pressed }) => ({
              flex: 1.3, height: 42, borderRadius: 12,
              overflow: 'hidden', opacity: pressed ? 0.85 : 1,
            })}
          >
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
            >
              <ChevronRight size={15} color="#fff" strokeWidth={2.2} />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Próxima</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </View>
  );
}
