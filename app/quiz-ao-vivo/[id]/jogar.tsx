import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useCallback, useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { useLiveQuizSocket } from '@/hooks/useLiveQuizSocket';
import { LiveQuizOption, LiveParticipant, WsEvent } from '@/types/liveQuiz';
import { useAuth } from '@/hooks/useAuth';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

/* ─── Timer bar ─────────────────────────────────────────────────────────── */
function TimerBar({
  secondsTotal,
  secondsRemaining,
}: {
  secondsTotal: number;
  secondsRemaining: number;
}) {
  const pct = Math.max(0, Math.min(1, secondsRemaining / secondsTotal));
  const color = pct > 0.4 ? '#22c55e' : pct > 0.2 ? '#f59e0b' : '#ef4444';
  return (
    <View
      style={{
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <View
        style={{ height: 4, borderRadius: 2, width: `${pct * 100}%`, backgroundColor: color }}
      />
    </View>
  );
}

/* ─── Mini ranking ──────────────────────────────────────────────────────── */
function MiniRanking({
  participants,
  userId,
}: {
  participants: LiveParticipant[];
  userId?: string;
}) {
  const { colors } = useColorScheme();
  const top5 = participants.slice(0, 5);
  return (
    <View
      style={[styles.miniRankCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[styles.miniRankTitle, { color: colors.foreground }]}>Ranking parcial</Text>
      {top5.map((p, i) => (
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

/* ─── Main screen ───────────────────────────────────────────────────────── */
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
        setSelectedOption(null);
        setAnswered(false);
        setAnswerResult(null);
        const sec = (event as any).seconds_remaining ?? 30;
        setTimer(Math.ceil(sec));
      } else if (event.event === 'question_closed') {
        if (timerInterval.current) clearInterval(timerInterval.current);
      }
    },
    [id, user],
  );

  const ws = useLiveQuizSocket(id ?? null, handleWsEvent);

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
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimer(initial);
    timerInterval.current = setInterval(() => {
      tick -= 1;
      setTimer(tick <= 0 ? 0 : tick);
      if (tick <= 0) clearInterval(timerInterval.current!);
    }, 1000);
    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws.phase, ws.currentQuestionIndex]);

  const answerMutation = useMutation({
    mutationFn: (optionId: string) => LiveQuizAPI.answer(id!, optionId),
    onSuccess: (result) => setAnswerResult(result),
    onError: () => setAnswerResult(null),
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
    if (answered || ws.phase !== 'question' || answerMutation.isPending) return;
    setSelectedOption(opt.id);
    setAnswered(true);
    answerMutation.mutate(opt.id);
  };

  const isCreator = ws.isCreator;
  const currentQ = ws.currentQuestion;
  const timeTotal = ws.quiz?.time_per_question ?? 30;

  /* ─── Loading ─── */
  if (!ws.wsReady && !ws.quiz) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Conectando...</Text>
      </View>
    );
  }

  /* ─── Phase: closed ─────────────────────────────────────────────────── */
  if (ws.phase === 'closed') {
    const closedQ = ws.closedQuestion;
    const correctAns = answered && answerResult?.is_correct;
    const wrongAns = answered && !answerResult?.is_correct;
    const headerBg = correctAns ? '#16a34a' : wrongAns ? '#dc2626' : '#64748b';

    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        {/* Result header */}
        <View
          style={[styles.closedHeader, { backgroundColor: headerBg, paddingTop: insets.top + 16 }]}
        >
          <View style={[styles.closedIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            {correctAns ? (
              <Check size={34} color="#fff" strokeWidth={3} />
            ) : wrongAns ? (
              <X size={34} color="#fff" strokeWidth={3} />
            ) : (
              <Clock size={34} color="#fff" strokeWidth={2} />
            )}
          </View>
          <Text style={styles.closedTitle}>
            {correctAns ? 'Correto!' : wrongAns ? 'Incorreto' : 'Tempo esgotado'}
          </Text>
          {answerResult && (
            <Text style={styles.closedPoints}>
              {answerResult.is_correct ? `+${answerResult.points} pts` : 'Sem pontos'}
            </Text>
          )}
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}
        >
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

              <View style={{ gap: 8, marginTop: 14 }}>
                {closedQ.options.map((opt, idx) => {
                  const isCorrect = opt.is_correct;
                  const wasSelected = selectedOption === opt.id;
                  const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

                  let bg = colors.muted;
                  let borderColor = 'transparent';
                  let badgeBg = colors.border;
                  let badgeContent: React.ReactNode = (
                    <Text style={[styles.optionBadgeText, { color: colors.mutedForeground }]}>
                      {letter}
                    </Text>
                  );

                  if (isCorrect) {
                    bg = '#16a34a18';
                    borderColor = '#16a34a';
                    badgeBg = '#16a34a';
                    badgeContent = <Check size={13} color="#fff" strokeWidth={3} />;
                  } else if (wasSelected && !isCorrect) {
                    bg = '#dc262614';
                    borderColor = '#dc2626';
                    badgeBg = '#dc2626';
                    badgeContent = <X size={13} color="#fff" strokeWidth={3} />;
                  }

                  return (
                    <View
                      key={opt.id}
                      style={[
                        styles.optionRow,
                        { backgroundColor: bg, borderColor, borderWidth: 1.5 },
                      ]}
                    >
                      <View style={[styles.optionBadge, { backgroundColor: badgeBg }]}>
                        {badgeContent}
                      </View>
                      <Text style={[styles.optionText, { color: colors.foreground }]}>
                        {opt.text}
                      </Text>
                    </View>
                  );
                })}
              </View>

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

        {/* Bottom bar */}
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
          {isCreator ? (
            <TouchableOpacity
              onPress={() => nextQuestionMutation.mutate()}
              disabled={nextQuestionMutation.isPending}
              activeOpacity={0.82}
              style={[
                styles.actionBtn,
                { backgroundColor: ws.isLast ? '#16a34a' : colors.primary },
              ]}
            >
              {nextQuestionMutation.isPending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : ws.isLast ? (
                <>
                  <Trophy size={20} color="#fff" strokeWidth={2} />
                  <Text style={styles.actionBtnText}>Ver resultado final</Text>
                </>
              ) : (
                <>
                  <Text style={styles.actionBtnText}>Próxima pergunta</Text>
                  <ChevronRight size={20} color="#fff" strokeWidth={2.5} />
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View style={[styles.waitingBanner, { backgroundColor: colors.muted }]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.waitingBannerText, { color: colors.mutedForeground }]}>
                {ws.isLast ? 'Calculando resultado...' : 'Aguardando próxima pergunta...'}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  /* ─── Phase: question ───────────────────────────────────────────────── */
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {/* Gradient header — same visual language as simulado */}
      <LinearGradient
        colors={GRAD}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 14 }}
      >
        {/* Row 1: quiz name + timer pill */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#fff' }} numberOfLines={1}>
              {ws.quiz?.name ?? 'Quiz ao Vivo'}
            </Text>
            <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
              Questão {ws.currentQuestionIndex + 1} de {ws.quiz?.question_count ?? '?'}
            </Text>
          </View>

          {ws.answeredCount > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Users size={12} color="rgba(255,255,255,0.65)" />
              <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
                {ws.answeredCount}/{ws.totalParticipants}
              </Text>
            </View>
          )}

          <View style={styles.timerPill}>
            <Clock size={13} color="#fff" strokeWidth={2.2} />
            <Text style={[styles.timerPillText, { color: timer < 10 ? '#fca5a5' : '#fff' }]}>
              {timer}s
            </Text>
          </View>
        </View>

        {/* Timer bar */}
        <TimerBar secondsTotal={timeTotal} secondsRemaining={timer} />

        {/* Row 3: WS status + Encerrar rodada */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            {ws.wsReady ? (
              <Wifi size={12} color="rgba(255,255,255,0.55)" strokeWidth={2} />
            ) : (
              <WifiOff size={12} color="rgba(255,255,255,0.4)" strokeWidth={2} />
            )}
            <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>
              {ws.wsReady ? 'Conectado' : 'Reconectando...'}
            </Text>
          </View>

          {isCreator && (
            <TouchableOpacity
              onPress={() => closeQuestionMutation.mutate()}
              disabled={closeQuestionMutation.isPending}
              style={styles.encerrarBtn}
            >
              <SkipForward size={13} color="#fff" strokeWidth={2} />
              <Text style={styles.encerrarBtnText}>Encerrar rodada</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Question + options */}
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question text card */}
        <View
          style={[
            styles.questionCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {currentQ ? (
            <Text style={[styles.questionText, { color: colors.foreground }]}>{currentQ.text}</Text>
          ) : (
            <ActivityIndicator color={colors.primary} />
          )}
        </View>

        {/* Option buttons — with letter badge like simulado */}
        {currentQ?.options.map((opt, idx) => {
          const isSelected = selectedOption === opt.id;
          const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

          let bg = colors.card;
          let borderColor = colors.border;
          let badgeBg = colors.muted;
          let badgeTextColor = colors.mutedForeground;
          let badgeContent: React.ReactNode = (
            <Text style={[styles.optionBadgeText, { color: badgeTextColor }]}>{letter}</Text>
          );

          if (isSelected && answered) {
            const correct = answerResult?.is_correct;
            bg = correct ? '#16a34a18' : '#dc262614';
            borderColor = correct ? '#16a34a' : '#dc2626';
            badgeBg = correct ? '#16a34a' : '#dc2626';
            badgeContent = correct ? (
              <Check size={13} color="#fff" strokeWidth={3} />
            ) : (
              <X size={13} color="#fff" strokeWidth={3} />
            );
          } else if (isSelected) {
            bg = colors.primary + '18';
            borderColor = colors.primary;
            badgeBg = colors.primary;
            badgeContent = (
              <Text style={[styles.optionBadgeText, { color: '#fff' }]}>{letter}</Text>
            );
          }

          return (
            <TouchableOpacity
              key={opt.id}
              onPress={() => handleSelectOption(opt)}
              disabled={answered || ws.phase !== 'question'}
              activeOpacity={0.75}
              style={[styles.optionBtn, { backgroundColor: bg, borderColor }]}
            >
              <View style={[styles.optionBadge, { backgroundColor: badgeBg }]}>{badgeContent}</View>
              <Text style={[styles.optionBtnText, { color: colors.foreground }]}>{opt.text}</Text>
            </TouchableOpacity>
          );
        })}

        {answered && (
          <View style={[styles.answeredBadge, { backgroundColor: colors.muted }]}>
            <Zap size={14} color={colors.mutedForeground} />
            <Text style={[styles.answeredBadgeText, { color: colors.mutedForeground }]}>
              Resposta enviada — aguarde a próxima pergunta
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14 },

  // Timer pill in header
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    flexShrink: 0,
  },
  timerPillText: { fontWeight: '800', fontSize: 15 },

  // Encerrar rodada button in header
  encerrarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  encerrarBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  // Question card
  questionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    minHeight: 72,
    justifyContent: 'center',
  },
  questionText: { fontSize: 15, fontWeight: '500', lineHeight: 22 },

  // Option button (active question phase)
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  optionBtnText: { fontSize: 14, fontWeight: '500', flex: 1, lineHeight: 20 },

  // Option row (closed phase)
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  optionText: { fontSize: 14, flex: 1, lineHeight: 20 },

  // Letter badge shared
  optionBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBadgeText: { fontSize: 13, fontWeight: '800' },

  // Answered banner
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

  // Closed phase header
  closedHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 6,
  },
  closedIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  closedTitle: { fontSize: 24, fontWeight: '900', color: '#fff' },
  closedPoints: { fontSize: 17, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },

  // Explanation box
  explanationBox: {
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    gap: 4,
  },
  explanationTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: { fontSize: 14, lineHeight: 20 },

  // Mini ranking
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

  // Bottom bar
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
  },
  waitingBannerText: { fontSize: 14, fontWeight: '600' },
});
