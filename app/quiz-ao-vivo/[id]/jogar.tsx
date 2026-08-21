import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Trophy,
  Zap,
  Check,
  X,
  ChevronRight,
  Users,
  Clock,
  Wifi,
  WifiOff,
  SkipForward,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { useLiveQuizSocket } from '@/hooks/useLiveQuizSocket';
import { LiveQuizOption, LiveParticipant, WsEvent } from '@/types/liveQuiz';
import { useAuth } from '@/hooks/useAuth';

/* ─── Timer bar ─────────────────────────────────────────────────────────────── */
function TimerBar({
  secondsTotal,
  secondsRemaining,
}: {
  secondsTotal: number;
  secondsRemaining: number;
}) {
  const { colors } = useColorScheme();
  const pct = Math.max(0, Math.min(1, secondsRemaining / secondsTotal));
  const color = pct > 0.4 ? colors.success : pct > 0.2 ? colors.warning : colors.destructive;
  return (
    <View style={[styles.timerOuter, { backgroundColor: colors.muted }]}>
      <View style={[styles.timerInner, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

/* ─── Ranking mini ──────────────────────────────────────────────────────────── */
function MiniRanking({
  participants,
  userId,
}: {
  participants: LiveParticipant[];
  userId?: string;
}) {
  const { colors } = useColorScheme();
  const top3 = participants.slice(0, 5);
  return (
    <View
      style={[styles.miniRankCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[styles.miniRankTitle, { color: colors.foreground }]}>Ranking parcial</Text>
      {top3.map((p, i) => (
        <View
          key={p.id}
          style={[
            styles.miniRankRow,
            p.user_id === userId && { backgroundColor: colors.primary + '14', borderRadius: 8 },
          ]}
        >
          <Text style={[styles.miniRankPos, { color: colors.mutedForeground }]}>{i + 1}.</Text>
          <Text style={[styles.miniRankName, { color: colors.foreground }]} numberOfLines={1}>
            {p.name}
          </Text>
          <Text style={[styles.miniRankScore, { color: colors.primary }]}>
            {p.score.toFixed(1)}
          </Text>
        </View>
      ))}
    </View>
  );
}

/* ─── Main screen ───────────────────────────────────────────────────────────── */
export default function JogarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const navigatedRef = useRef(false);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answerResult, setAnswerResult] = useState<{ is_correct: boolean; points: number } | null>(
    null,
  );
  const [timer, setTimer] = useState<number>(30);
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeAnim = useMemo(() => new Animated.Value(1), []);

  const fadeIn = useCallback(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleWsEvent = useCallback(
    (event: WsEvent) => {
      if (navigatedRef.current) return;

      if (event.event === 'quiz_finished') {
        navigatedRef.current = true;
        router.replace(`/quiz-ao-vivo/${id}/ranking` as any);
      } else if (event.event === 'quiz_cancelled') {
        Alert.alert('Quiz encerrado', 'O criador encerrou o quiz.', [
          { text: 'OK', onPress: () => router.replace('/quiz-ao-vivo/' as any) },
        ]);
      } else if (event.event === 'participant_removed') {
        const ev = event as any;
        if (user && String(ev.user_id) === String(user.id)) {
          Alert.alert('Removido', 'Você foi removido desta sala.', [
            { text: 'OK', onPress: () => router.replace('/quiz-ao-vivo/' as any) },
          ]);
        }
      } else if (event.event === 'next_question' || event.event === 'quiz_started') {
        // Reset per-question state
        setSelectedOption(null);
        setAnswered(false);
        setAnswerResult(null);
        const sec = (event as any).seconds_remaining ?? 30;
        setTimer(Math.ceil(sec));
        fadeIn();
      } else if (event.event === 'question_closed') {
        if (timerInterval.current) clearInterval(timerInterval.current);
      }
    },
    [id, user, fadeIn],
  );

  const ws = useLiveQuizSocket(id ?? null, handleWsEvent);

  // Navigate away if quiz is already finished
  useEffect(() => {
    if (!navigatedRef.current && ws.quiz?.status === 'finished') {
      navigatedRef.current = true;
      router.replace(`/quiz-ao-vivo/${id}/ranking` as any);
    }
    if (!navigatedRef.current && ws.quiz?.status === 'cancelled') {
      navigatedRef.current = true;
      router.replace('/quiz-ao-vivo/' as any);
    }
  }, [ws.quiz?.status, id]);

  // Timer countdown
  useEffect(() => {
    if (ws.phase !== 'question') return;
    const sec = ws.secondsRemaining;
    if (sec === null) return;

    const initial = Math.ceil(sec);
    if (timerInterval.current) clearInterval(timerInterval.current);
    let tick = initial;
    timerInterval.current = setInterval(() => {
      tick -= 1;
      setTimer(tick <= 0 ? 0 : tick);
      if (tick <= 0) clearInterval(timerInterval.current!);
    }, 1000);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimer(initial);

    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws.phase, ws.currentQuestionIndex]);

  const answerMutation = useMutation({
    mutationFn: (optionId: string) => LiveQuizAPI.answer(id!, optionId),
    onSuccess: (result) => {
      setAnswerResult(result);
    },
    onError: (err: any) => {
      // Already answered or time expired — just show as answered
      setAnswerResult(null);
    },
  });

  const closeQuestionMutation = useMutation({
    mutationFn: () => LiveQuizAPI.closeQuestion(id!),
    onError: () => {},
  });

  const nextQuestionMutation = useMutation({
    mutationFn: () => LiveQuizAPI.nextQuestion(id!),
    onError: () => {},
  });

  const handleSelectOption = (opt: LiveQuizOption) => {
    if (answered || ws.phase !== 'question') return;
    if (answerMutation.isPending) return;
    setSelectedOption(opt.id);
    setAnswered(true);
    answerMutation.mutate(opt.id);
  };

  const isCreator = ws.quiz?.is_creator ?? false;
  const currentQ = ws.currentQuestion;
  const timeTotal = ws.quiz?.time_per_question ?? 30;

  /* ─── Phase: waiting ─── */
  if (!ws.wsReady && !ws.quiz) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Conectando...</Text>
      </View>
    );
  }

  /* ─── Phase: question_closed ─── */
  if (ws.phase === 'closed') {
    const closedQ = ws.closedQuestion;

    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.closedHeader,
            {
              backgroundColor: answerResult?.is_correct
                ? colors.success + '22'
                : answered
                  ? colors.destructive + '18'
                  : colors.muted,
              paddingTop: insets.top + 16,
            },
          ]}
        >
          <View style={styles.closedIconRow}>
            {answered ? (
              answerResult?.is_correct ? (
                <View style={[styles.closedIcon, { backgroundColor: colors.success }]}>
                  <Check size={28} color="#fff" strokeWidth={3} />
                </View>
              ) : (
                <View style={[styles.closedIcon, { backgroundColor: colors.destructive }]}>
                  <X size={28} color="#fff" strokeWidth={3} />
                </View>
              )
            ) : (
              <View style={[styles.closedIcon, { backgroundColor: colors.mutedForeground }]}>
                <Clock size={28} color="#fff" strokeWidth={2} />
              </View>
            )}
          </View>
          <Text style={[styles.closedTitle, { color: colors.foreground }]}>
            {answered ? (answerResult?.is_correct ? 'Correto!' : 'Incorreto') : 'Tempo esgotado'}
          </Text>
          {answerResult && (
            <Text
              style={[
                styles.closedPoints,
                { color: answerResult.is_correct ? colors.success : colors.destructive },
              ]}
            >
              {answerResult.is_correct ? `+${answerResult.points} pts` : 'Sem pontos'}
            </Text>
          )}
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 100 }}>
          {closedQ && (
            <View
              style={[
                styles.questionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.questionText, { color: colors.foreground }]}>
                {closedQ.text}
              </Text>
              {closedQ.options.map((opt) => {
                const isCorrect = opt.is_correct;
                const wasSelected = selectedOption === opt.id;
                let bg = colors.muted;
                let borderColor = 'transparent';
                if (isCorrect) {
                  bg = colors.success + '22';
                  borderColor = colors.success;
                } else if (wasSelected && !isCorrect) {
                  bg = colors.destructive + '14';
                  borderColor = colors.destructive;
                }

                return (
                  <View
                    key={opt.id}
                    style={[
                      styles.optionRow,
                      { backgroundColor: bg, borderColor, borderWidth: 1.5 },
                    ]}
                  >
                    {isCorrect ? (
                      <Check size={16} color={colors.success} strokeWidth={2.5} />
                    ) : wasSelected ? (
                      <X size={16} color={colors.destructive} strokeWidth={2.5} />
                    ) : null}
                    <Text style={[styles.optionText, { color: colors.foreground }]}>
                      {opt.text}
                    </Text>
                  </View>
                );
              })}
              {closedQ.explanation ? (
                <View style={[styles.explanationBox, { backgroundColor: colors.primary + '12' }]}>
                  <Text style={[styles.explanationTitle, { color: colors.primary }]}>
                    Explicação
                  </Text>
                  <Text style={[styles.explanationText, { color: colors.foreground }]}>
                    {closedQ.explanation}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {ws.quiz?.show_partial_ranking && (
            <MiniRanking participants={ws.closedRanking} userId={user?.id} />
          )}
        </ScrollView>

        {/* Creator actions */}
        {isCreator && (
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
            {!ws.isLast ? (
              <TouchableOpacity
                onPress={() => nextQuestionMutation.mutate()}
                disabled={nextQuestionMutation.isPending}
                activeOpacity={0.82}
                style={[styles.nextBtn, { backgroundColor: colors.primary }]}
              >
                {nextQuestionMutation.isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={styles.nextBtnText}>Próxima pergunta</Text>
                    <ChevronRight size={20} color="#fff" strokeWidth={2.5} />
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => nextQuestionMutation.mutate()}
                disabled={nextQuestionMutation.isPending}
                activeOpacity={0.82}
                style={[styles.nextBtn, { backgroundColor: '#22c55e' }]}
              >
                {nextQuestionMutation.isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Trophy size={20} color="#fff" strokeWidth={2} />
                    <Text style={styles.nextBtnText}>Ver resultado final</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}

        {!isCreator && !ws.isLast && (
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
            <View style={[styles.waitingNextBanner, { backgroundColor: colors.muted }]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.waitingNextText, { color: colors.mutedForeground }]}>
                Aguardando próxima pergunta...
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  }

  /* ─── Phase: question ─── */
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.quizHeader,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: insets.top + 8,
          },
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[styles.questionCounter, { color: colors.mutedForeground }]}>
              {ws.currentQuestionIndex + 1}/{ws.quiz?.question_count ?? '?'}
            </Text>
            {ws.wsReady ? (
              <Wifi size={14} color={colors.success} strokeWidth={2} />
            ) : (
              <WifiOff size={14} color={colors.mutedForeground} strokeWidth={2} />
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {ws.answeredCount > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Users size={13} color={colors.mutedForeground} />
                <Text style={[styles.answeredText, { color: colors.mutedForeground }]}>
                  {ws.answeredCount}/{ws.totalParticipants}
                </Text>
              </View>
            )}
            <Text
              style={[
                styles.timerText,
                { color: timer < 10 ? colors.destructive : colors.foreground },
              ]}
            >
              {timer}s
            </Text>
          </View>
        </View>

        <TimerBar secondsTotal={timeTotal} secondsRemaining={timer} />

        {/* Creator: close question button */}
        {isCreator && (
          <TouchableOpacity
            onPress={() => closeQuestionMutation.mutate()}
            disabled={closeQuestionMutation.isPending}
            style={[styles.closeQBtn, { backgroundColor: colors.muted }]}
          >
            <SkipForward size={14} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={[styles.closeQText, { color: colors.mutedForeground }]}>
              Encerrar rodada
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question text */}
        {currentQ ? (
          <View
            style={[
              styles.questionCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.questionText, { color: colors.foreground }]}>{currentQ.text}</Text>
          </View>
        ) : (
          <View
            style={[
              styles.questionCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <ActivityIndicator color={colors.primary} />
          </View>
        )}

        {/* Options */}
        {currentQ?.options.map((opt) => {
          const isSelected = selectedOption === opt.id;
          let bg = colors.card;
          let borderColor = colors.border;
          let textColor = colors.foreground;

          if (isSelected && answered) {
            bg = answerResult?.is_correct ? colors.success + '22' : colors.destructive + '14';
            borderColor = answerResult?.is_correct ? colors.success : colors.destructive;
            textColor = answerResult?.is_correct ? colors.success : colors.destructive;
          } else if (isSelected) {
            bg = colors.primary + '18';
            borderColor = colors.primary;
            textColor = colors.primary;
          }

          return (
            <TouchableOpacity
              key={opt.id}
              onPress={() => handleSelectOption(opt)}
              disabled={answered || ws.phase !== 'question'}
              activeOpacity={0.75}
              style={[styles.optionBtn, { backgroundColor: bg, borderColor }]}
            >
              <Text style={[styles.optionBtnText, { color: textColor }]}>{opt.text}</Text>
              {isSelected &&
                answered &&
                (answerResult?.is_correct ? (
                  <Check size={18} color={colors.success} strokeWidth={2.5} />
                ) : (
                  <X size={18} color={colors.destructive} strokeWidth={2.5} />
                ))}
            </TouchableOpacity>
          );
        })}

        {answered && !answerResult && answerMutation.isPending && (
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <ActivityIndicator color={colors.primary} />
          </View>
        )}

        {answered && (
          <View style={[styles.answeredBadge, { backgroundColor: colors.muted }]}>
            <Zap size={14} color={colors.mutedForeground} />
            <Text style={[styles.answeredBadgeText, { color: colors.mutedForeground }]}>
              Resposta enviada — aguarde a próxima pergunta
            </Text>
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14 },
  quizHeader: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  questionCounter: { fontSize: 13, fontWeight: '600' },
  timerText: { fontSize: 16, fontWeight: '800', minWidth: 32, textAlign: 'right' },
  answeredText: { fontSize: 12 },
  timerOuter: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  timerInner: {
    height: 6,
    borderRadius: 3,
  },
  closeQBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  closeQText: { fontSize: 12, fontWeight: '600' },
  questionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    minHeight: 80,
    justifyContent: 'center',
  },
  questionText: { fontSize: 16, fontWeight: '600', lineHeight: 24 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  optionBtnText: { fontSize: 15, fontWeight: '600', flex: 1 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  optionText: { fontSize: 14, flex: 1 },
  answeredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 4,
    justifyContent: 'center',
  },
  answeredBadgeText: { fontSize: 13, fontWeight: '600' },
  // Closed phase
  closedHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 6,
  },
  closedIconRow: { marginBottom: 4 },
  closedIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closedTitle: { fontSize: 22, fontWeight: '900' },
  closedPoints: { fontSize: 16, fontWeight: '700' },
  explanationBox: {
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    gap: 4,
  },
  explanationTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: { fontSize: 14, lineHeight: 20 },
  miniRankCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 4,
    marginTop: 12,
  },
  miniRankTitle: { fontSize: 13, fontWeight: '800', marginBottom: 6 },
  miniRankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  miniRankPos: { fontSize: 13, fontWeight: '700', width: 20 },
  miniRankName: { flex: 1, fontSize: 13, fontWeight: '600' },
  miniRankScore: { fontSize: 13, fontWeight: '800' },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  waitingNextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
  },
  waitingNextText: { fontSize: 14, fontWeight: '600' },
});
