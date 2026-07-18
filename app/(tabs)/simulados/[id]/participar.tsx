import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  Alert,
  BackHandler,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Image as ExpoImage } from 'expo-image';
import { X, Clock, BookOpen, ArrowLeft, ArrowRight, Flag, ImageIcon } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ParticipationAPI } from '@/api/participation';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { secondsToTimer } from '@/utils/date';
import { QuestionPlay } from '@/types/question';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GRAD_DEEP = ['hsl(260, 100%, 40%)', 'hsl(280, 100%, 50%)', 'hsl(320, 100%, 60%)'] as const;
const GRAD_BRAND = ['hsl(260, 100%, 65%)', 'hsl(320, 100%, 75%)'] as const;
const PRIMARY = 'hsl(260, 100%, 65%)';
const PRIMARY_ON = 'hsl(260, 100%, 60%)'; // active/selected border color (prototype --primary-on)
const TEXT_BODY = 'hsl(240, 8%, 28%)'; // unselected option text (prototype --text-body)
// rgba equivalent of hsl(260,100%,65%) for alpha compositing
const PRIMARY_RGBA = '135, 77, 255';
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
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finishing, setFinishing] = useState(false);
  // Measured height of the flex options container so we can give each option an explicit px height.
  // This is needed because TouchableOpacity/Pressable with flex:1 doesn't stretch in RN Fabric (new arch).
  const [optionsContainerH, setOptionsContainerH] = useState(0);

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

  // Countdown timer (when quiz has a time limit)
  useEffect(() => {
    if (timeRemaining === null || !participationId) return;
    if (timeRemaining <= 0) {
      handleFinishRef.current();
      return;
    }
    const t = setTimeout(() => setTimeRemaining((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [timeRemaining, participationId]);

  // Elapsed count-up timer (when no time limit)
  useEffect(() => {
    if (!participationId || quiz?.time_limit_minutes) return;
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [participationId, quiz?.time_limit_minutes]);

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
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 12 }}
        >
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>Carregando prova...</Text>
        </LinearGradient>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: `rgba(${PRIMARY_RGBA}, 0.1)`, alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={32} color={PRIMARY} />
          </View>
          <ActivityIndicator size="large" color={PRIMARY} />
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
  const hasImage = !!current.image;

  // Timer display
  const displayTime = timeRemaining !== null
    ? secondsToTimer(timeRemaining)
    : secondsToTimer(elapsedSeconds);
  // Prototype: low = secs < 300 (5 min); warn = secs < 600 (10 min)
  const timerLow = timeRemaining !== null && timeRemaining < 300;
  const timerWarn = timeRemaining !== null && timeRemaining >= 300 && timeRemaining < 600;
  const timerBgColor = timerLow
    ? 'hsl(0, 84%, 50%)'
    : timerWarn
    ? 'hsl(38, 92%, 46%)'
    : 'rgba(255,255,255,0.16)';

  const sortedOptions = [...current.options].sort((a, b) => a.order_index - b.order_index);

  const renderOption = (opt: typeof sortedOptions[0], idx: number, flexible: boolean) => {
    const selected = answers[current.id] === opt.id;
    const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

    // Without image: smaller sizes, flex-fill height (flexible=true)
    // With image: larger sizes, fixed padding in scrollview (flexible=false)
    const badgeSize = flexible ? 24 : 30;
    const badgeRadius = flexible ? 7 : 9;
    const badgeFontSize = flexible ? 12 : 14;
    const textFontSize = flexible ? 12.5 : 14.5;
    const optionGap = flexible ? 10 : 13;
    const optionRadius = flexible ? 11 : 14;
    const optionPaddingH = flexible ? 12 : 15;
    const optionPaddingV = flexible ? 0 : 15;

    const badge = selected ? (
      <LinearGradient
        colors={GRAD_BRAND}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: badgeSize,
          height: badgeSize,
          borderRadius: badgeRadius,
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontWeight: '800', fontSize: badgeFontSize, color: '#fff' }}>{letter}</Text>
      </LinearGradient>
    ) : (
      <View
        style={{
          width: badgeSize,
          height: badgeSize,
          borderRadius: badgeRadius,
          flexShrink: 0,
          borderWidth: 1.5,
          borderColor: colors.border,
          backgroundColor: colors.muted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontWeight: '800', fontSize: badgeFontSize, color: colors.mutedForeground }}>{letter}</Text>
      </View>
    );

    const label = (
      <Text
        style={{
          flexShrink: 1,
          flexGrow: 1,
          fontSize: textFontSize,
          lineHeight: textFontSize * (flexible ? 1.3 : 1.4),
          fontWeight: selected ? '600' : '500',
          color: selected ? colors.foreground : TEXT_BODY,
        }}
      >
        {opt.text}
      </Text>
    );

    if (flexible) {
      // No-image: Touchables don't stretch with flex:1 in RN Fabric (new arch).
      // We measure the container height via onLayout and give each option an explicit px height.
      const numOpts = sortedOptions.length;
      const optH = optionsContainerH > 0
        ? Math.floor((optionsContainerH - (numOpts - 1) * 6) / numOpts)
        : undefined;
      return (
        <TouchableOpacity
          key={opt.id}
          onPress={() => handleSelect(current.id, opt.id)}
          activeOpacity={0.82}
          accessibilityRole="radio"
          accessibilityState={{ selected }}
          style={{
            height: optH,
            flexDirection: 'row',
            alignItems: 'center',
            gap: optionGap,
            paddingHorizontal: optionPaddingH,
            borderRadius: optionRadius,
            borderWidth: 1.5,
            borderColor: selected ? PRIMARY_ON : colors.border,
            backgroundColor: selected ? `rgba(${PRIMARY_RGBA}, 0.08)` : colors.card,
          }}
        >
          {badge}
          {label}
        </TouchableOpacity>
      );
    }

    // With-image: no flex needed — height comes from paddingVertical inside ScrollView.
    return (
      <Pressable
        key={opt.id}
        onPress={() => handleSelect(current.id, opt.id)}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: optionGap,
          paddingHorizontal: optionPaddingH,
          paddingVertical: optionPaddingV,
          borderRadius: optionRadius,
          borderWidth: 1.5,
          borderColor: selected ? PRIMARY_ON : colors.border,
          backgroundColor: selected ? `rgba(${PRIMARY_RGBA}, 0.08)` : colors.card,
          opacity: pressed ? 0.82 : 1,
        })}
      >
        {badge}
        {label}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Header ── */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 18,
          paddingBottom: hasImage ? 16 : 12,
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        {/* decorative circle */}
        <View
          style={{ position: 'absolute', top: -80, right: -50, width: 200, height: 200, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 100 }}
          pointerEvents="none"
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
          {/* X close button */}
          <Pressable
            onPress={() =>
              Alert.alert('Sair da prova?', 'Seu progresso será mantido.', [
                { text: 'Continuar', style: 'cancel' },
                { text: 'Sair', style: 'destructive', onPress: () => router.back() },
              ])
            }
            style={({ pressed }) => ({
              width: 38,
              height: 38,
              borderRadius: 11,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <X size={17} color="#fff" strokeWidth={2.5} />
          </Pressable>

          {/* Title + subtitle */}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#fff', letterSpacing: -0.15 }} numberOfLines={1}>
              {quiz?.title ?? 'Prova'}
            </Text>
            {(quiz?.cargo || quiz?.banca_sigla) && (
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)', marginTop: 1 }} numberOfLines={1}>
                {quiz?.cargo}{quiz?.banca_sigla ? ` · ${quiz.banca_sigla}` : ''}
              </Text>
            )}
          </View>

          {/* Timer — always visible (count-down or count-up) */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 12,
              backgroundColor: timerBgColor,
              flexShrink: 0,
            }}
          >
            <Clock size={14} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14, fontVariant: ['tabular-nums'] }}>
              {displayTime}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── Progress sub-header ── */}
      <View
        style={{
          paddingHorizontal: 18,
          paddingTop: hasImage ? 16 : 10,
          paddingBottom: hasImage ? 12 : 8,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          flexShrink: 0,
        }}
      >
        {/* Counter row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 }}>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
            Questão{' '}
            <Text style={{ color: colors.foreground, fontWeight: '700' }}>{currentIndex + 1}</Text>
            {' '}de {total}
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

        {/* Question dots — only when no image */}
        {!hasImage && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            style={{ marginHorizontal: -18, paddingHorizontal: 18, paddingBottom: 2 }}
          >
            {questions.map((q, idx) => {
              const answered = !!answers[q.id];
              const active = idx === currentIndex;
              return (
                <Pressable
                  key={q.id}
                  onPress={() => setCurrentIndex(idx)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    borderWidth: 1.5,
                    borderColor: active ? PRIMARY_ON : answered ? `rgba(${PRIMARY_RGBA}, 0.3)` : colors.border,
                    backgroundColor: active ? PRIMARY_ON : answered ? `rgba(${PRIMARY_RGBA}, 0.1)` : colors.card,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontWeight: '700',
                      fontSize: 13,
                      color: active ? '#fff' : answered ? PRIMARY_ON : colors.mutedForeground,
                    }}
                  >
                    {idx + 1}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* ── Question area ── */}
      {hasImage ? (
        /* WITH IMAGE — question text + fixed image + scrollable options */
        <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 16, flexDirection: 'column', minHeight: 0 }}>
          {/* Discipline badge */}
          {current.discipline_name && (
            <View
              style={{
                alignSelf: 'flex-start',
                marginBottom: 12,
                flexShrink: 0,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 99,
                backgroundColor: `rgba(${PRIMARY_RGBA}, 0.1)`,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: PRIMARY }}>{current.discipline_name}</Text>
            </View>
          )}

          {/* Question text */}
          <Text
            style={{
              fontSize: 14,
              lineHeight: 14 * 1.45,
              fontWeight: '500',
              color: colors.foreground,
              marginBottom: 12,
              flexShrink: 0,
            }}
          >
            {current.text}
          </Text>

          {/* Image — fixed height 130 */}
          <View
            style={{
              width: '100%',
              height: 130,
              borderRadius: 14,
              overflow: 'hidden',
              borderWidth: 1.5,
              borderColor: colors.border,
              backgroundColor: colors.muted,
              flexShrink: 0,
              marginBottom: 6,
            }}
          >
            <ExpoImage source={{ uri: current.image! }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          </View>

          {/* Caption */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, flexShrink: 0 }}>
            <ImageIcon size={12} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={{ fontSize: 10.5, color: colors.mutedForeground }}>Figura 1 — Mapa de biomas (toque para ampliar)</Text>
          </View>

          {/* Options — scrollable */}
          <ScrollView
            style={{ flex: 1, minHeight: 0 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
          >
            {sortedOptions.map((opt, idx) => renderOption(opt, idx, false))}
          </ScrollView>
        </View>
      ) : (
        /* WITHOUT IMAGE — options flex-fill remaining space */
        <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 14, flexDirection: 'column', minHeight: 0 }}>
          {/* Discipline badge */}
          {current.discipline_name && (
            <View
              style={{
                alignSelf: 'flex-start',
                marginBottom: 8,
                flexShrink: 0,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 99,
                backgroundColor: `rgba(${PRIMARY_RGBA}, 0.1)`,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: PRIMARY }}>{current.discipline_name}</Text>
            </View>
          )}

          {/* Question text */}
          <Text
            style={{
              fontSize: 13.5,
              lineHeight: 13.5 * 1.4,
              fontWeight: '500',
              color: colors.foreground,
              marginBottom: 10,
              flexShrink: 0,
            }}
          >
            {current.text}
          </Text>

          {/* Options — flex fill, measured to give each option an explicit height */}
          <View
            style={{ flex: 1, gap: 6, minHeight: 0 }}
            onLayout={e => setOptionsContainerH(e.nativeEvent.layout.height)}
          >
            {sortedOptions.map((opt, idx) => renderOption(opt, idx, true))}
          </View>
        </View>
      )}

      {/* ── Navigation footer ── */}
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 18,
          paddingTop: hasImage ? 10 : 8,
          paddingBottom: Math.max(insets.bottom, 8) + 8,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          flexShrink: 0,
        }}
      >
        {/* Anterior */}
        <TouchableOpacity
          onPress={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          activeOpacity={0.75}
          style={{
            flex: 1,
            height: 42,
            borderWidth: 1.5,
            borderColor: colors.border,
            borderRadius: 12,
            backgroundColor: colors.card,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            opacity: currentIndex === 0 ? 0.5 : 1,
          }}
        >
          <ArrowLeft size={14} color={currentIndex === 0 ? colors.mutedForeground : colors.foreground} strokeWidth={2.2} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: currentIndex === 0 ? colors.mutedForeground : colors.foreground }}>Anterior</Text>
        </TouchableOpacity>

        {/* Próxima / Finalizar */}
        {isLast ? (
          <TouchableOpacity
            onPress={handleFinishPress}
            disabled={finishing}
            activeOpacity={0.82}
            style={{
              flex: 1.3,
              height: 42,
              borderRadius: 12,
              overflow: 'hidden',
              opacity: finishing ? 0.82 : 1,
            }}
          >
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ flex: 1, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
            >
              <Flag size={14} color="#fff" strokeWidth={2} />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>
                {finishing ? 'Finalizando...' : 'Finalizar'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            activeOpacity={0.82}
            style={{
              flex: 1.3,
              height: 42,
              borderRadius: 12,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ flex: 1, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 }}
            >
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Próxima</Text>
              <ArrowRight size={14} color="#fff" strokeWidth={2.2} />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}