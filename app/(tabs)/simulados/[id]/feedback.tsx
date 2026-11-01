import { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CalendarCheck,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  BookOpen,
  Zap,
  Sparkles,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { EmptyState } from '@/components/ui/EmptyState';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton, goBackSafe } from '@/components/layout/BackButton';
import { SimuladosAPI } from '@/api/simulados';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

const GAUGE_SIZE = 76;
const GAUGE_R = 34;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;

interface Slide {
  key: string;
  label: string;
  Icon: React.ElementType;
  accent: string;
  soft: string;
  prompt: string;
  narration: string;
}

const SLIDES: Slide[] = [
  {
    key: 'diagnostico',
    label: 'Diagnóstico',
    Icon: Brain,
    accent: 'hsl(260, 90%, 58%)',
    soft: 'hsla(260, 90%, 58%, 0.10)',
    narration: 'Analisei todos os seus dados. Veja o panorama completo do seu desempenho.',
    prompt:
      'Faça um diagnóstico geral resumido do meu desempenho neste simulado, destacando pontos positivos e negativos em no máximo 4 tópicos.',
  },
  {
    key: 'fortes',
    label: 'Pontos Fortes',
    Icon: CalendarCheck,
    accent: 'hsl(152, 60%, 38%)',
    soft: 'hsla(152, 60%, 45%, 0.12)',
    narration: 'Essas são as áreas onde você se destacou. Reconheça seus pontos positivos.',
    prompt:
      'Liste meus pontos fortes neste simulado: disciplinas com melhor aproveitamento e habilidades que demonstrei.',
  },
  {
    key: 'criticos',
    label: 'Pontos Críticos',
    Icon: AlertTriangle,
    accent: 'hsl(0, 72%, 50%)',
    soft: 'hsla(0, 72%, 55%, 0.12)',
    narration: 'Atenção redobrada aqui. Esses pontos mais impactam sua nota.',
    prompt:
      'Liste meus pontos críticos: onde mais errei, quais disciplinas/tópicos precisam de mais atenção e por quê.',
  },
  {
    key: 'estudar',
    label: 'O que Estudar',
    Icon: BookOpen,
    accent: 'hsl(38, 92%, 44%)',
    soft: 'hsla(38, 92%, 50%, 0.12)',
    narration: 'Guia de estudos personalizado com base nos seus erros específicos.',
    prompt:
      'Com base nos meus erros neste simulado, liste os tópicos e disciplinas que devo estudar prioritariamente, do mais urgente ao menos urgente.',
  },
  {
    key: 'plano',
    label: 'Plano de Ação',
    Icon: Zap,
    accent: 'hsl(217, 91%, 52%)',
    soft: 'hsla(217, 91%, 55%, 0.12)',
    narration: 'Seu roteiro personalizado para maximizar a aprovação.',
    prompt:
      'Quais são os próximos passos práticos e concretos que devo tomar para melhorar meu desempenho? Seja específico e objetivo.',
  },
];

function pctColor(p: number) {
  return p >= 70 ? 'hsl(152, 60%, 40%)' : p >= 50 ? 'hsl(38, 92%, 42%)' : 'hsl(0, 72%, 52%)';
}

function barColor(p: number) {
  return p >= 70 ? 'hsl(152, 60%, 45%)' : p >= 50 ? 'hsl(38, 92%, 50%)' : 'hsl(0, 72%, 55%)';
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h${m.toString().padStart(2, '0')}m`;
  return `${m}min`;
}

interface ContextCard {
  title: string;
  pct: number;
  color: string;
  bar: string;
  sub: string;
}

function buildContextCards(slideKey: string, perf: any): ContextCard[] {
  const total =
    (perf?.correct_count ?? 0) + (perf?.wrong_count ?? 0) + (perf?.unanswered_count ?? 0);
  const avgPct = Math.round(perf?.percentage ?? 0);
  const bestPct = Math.round(perf?.best_percentage ?? avgPct);
  const attempts = perf?.attempts ?? 1;
  const correctCount = perf?.correct_count ?? 0;
  const wrongCount = perf?.wrong_count ?? 0;
  const unansweredCount = perf?.unanswered_count ?? 0;
  const correctPct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const wrongPct = total > 0 ? Math.round((wrongCount / total) * 100) : 0;
  const unansweredPct = total > 0 ? Math.round((unansweredCount / total) * 100) : 0;

  switch (slideKey) {
    case 'diagnostico':
      return [
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: `${correctCount} acertos`,
        },
        {
          title: 'Melhor nota',
          pct: bestPct,
          color: pctColor(bestPct),
          bar: barColor(bestPct),
          sub: `em ${attempts} tentativa${attempts !== 1 ? 's' : ''}`,
        },
        {
          title: 'Acertos',
          pct: correctPct,
          color: pctColor(correctPct),
          bar: barColor(correctPct),
          sub: `${correctCount}/${total} questões`,
        },
      ];
    case 'fortes':
      return [
        {
          title: 'Acertos',
          pct: correctPct,
          color: pctColor(correctPct),
          bar: barColor(correctPct),
          sub: `${correctCount}/${total} questões`,
        },
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: `${correctCount} respostas certas`,
        },
      ];
    case 'criticos':
      return [
        {
          title: 'Erros',
          pct: wrongPct,
          color: pctColor(100 - wrongPct),
          bar: barColor(100 - wrongPct),
          sub: `${wrongCount} respostas erradas`,
        },
        {
          title: 'Sem resposta',
          pct: unansweredPct,
          color: pctColor(50),
          bar: barColor(50),
          sub: `${unansweredCount} questões`,
        },
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: 'média geral',
        },
      ];
    case 'estudar':
      return [
        {
          title: 'Acertos',
          pct: correctPct,
          color: pctColor(correctPct),
          bar: barColor(correctPct),
          sub: `${correctCount}/${total} questões`,
        },
        {
          title: 'Erros',
          pct: wrongPct,
          color: pctColor(100 - wrongPct),
          bar: barColor(100 - wrongPct),
          sub: `${wrongCount} respostas erradas`,
        },
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: 'média geral',
        },
      ];
    case 'plano':
      return [
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: `${correctCount} acertos`,
        },
        {
          title: 'Melhor nota',
          pct: bestPct,
          color: pctColor(bestPct),
          bar: barColor(bestPct),
          sub: `em ${attempts} tentativa${attempts !== 1 ? 's' : ''}`,
        },
        {
          title: 'Meta sugerida',
          pct: Math.min(100, avgPct + 10),
          color: 'hsl(217, 91%, 50%)',
          bar: 'hsl(217, 91%, 55%)',
          sub: 'próxima tentativa',
        },
      ];
    default:
      return [
        {
          title: 'Aproveitamento',
          pct: avgPct,
          color: pctColor(avgPct),
          bar: barColor(avgPct),
          sub: `${correctCount} acertos`,
        },
        {
          title: 'Melhor nota',
          pct: bestPct,
          color: pctColor(bestPct),
          bar: barColor(bestPct),
          sub: `em ${attempts} tentativa${attempts !== 1 ? 's' : ''}`,
        },
        {
          title: 'Acertos',
          pct: correctPct,
          color: pctColor(correctPct),
          bar: barColor(correctPct),
          sub: `${correctCount}/${total} questões`,
        },
      ];
  }
}

export default function FeedbackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideContent, setSlideContent] = useState<Record<number, string>>({});
  const scrollRef = useRef<ScrollView>(null);

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const {
    data: perf,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['meu-desempenho', id],
    queryFn: () => ParticipationAPI.myPerformance(id!),
    enabled: !!id,
  });

  const feedbackMutation = useMutation({
    mutationFn: ({ slideIdx, prompt }: { slideIdx: number; prompt: string }) =>
      ParticipationAPI.feedback(id!, prompt),
    onSuccess: (res, vars) => {
      setSlideContent((prev) => ({ ...prev, [vars.slideIdx]: res.response }));
    },
  });

  const selectSlide = (idx: number) => {
    setActiveSlide(idx);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (!slideContent[idx]) {
      feedbackMutation.mutate({ slideIdx: idx, prompt: SLIDES[idx].prompt });
    }
  };

  useEffect(() => {
    if (perf && !slideContent[0]) {
      feedbackMutation.mutate({ slideIdx: 0, prompt: SLIDES[0].prompt });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perf]);

  // Scroll to top whenever content changes or slide switches
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeSlide, slideContent]);

  const header = (
    <LinearGradient
      colors={GRAD_DEEP}
      start={{ x: 0.16, y: 1 }}
      end={{ x: 0.84, y: 0 }}
      style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: 12,
        flexShrink: 0,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <BackButton variant="gradient" fallbackHref={`/simulados/${id}/informacoes`} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: '#fff' }}>
              Análise do Prof. Nexus
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                backgroundColor: 'rgba(255,255,255,0.20)',
                borderRadius: 99,
                paddingHorizontal: 7,
                paddingVertical: 2,
              }}
            >
              <Sparkles size={9} color="#fff" strokeWidth={2} />
              <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>IA</Text>
            </View>
          </View>
          {quiz?.title && (
            <Text
              style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.70)', marginTop: 1 }}
              numberOfLines={1}
            >
              {quiz.title}
            </Text>
          )}
        </View>
      </View>
    </LinearGradient>
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {header}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {header}
        <EmptyState
          title="Erro"
          description={(error as Error).message}
          actionLabel="Voltar"
          onAction={() => goBackSafe(`/simulados/${id}/informacoes`)}
        />
      </View>
    );
  }

  const avgPct = perf?.percentage ?? 0;
  const bestPct = perf?.best_percentage ?? avgPct;
  const attempts = perf?.attempts ?? 1;
  const timeSeconds = perf?.time_used_seconds ?? 0;
  const avgColor = pctColor(avgPct);
  const gaugeDash = (avgPct / 100) * GAUGE_CIRC;

  const slide = SLIDES[activeSlide];
  const SlideIcon = slide.Icon;
  const content = slideContent[activeSlide];
  const isLoadingSlide = feedbackMutation.isPending && !content;
  const contextCards = perf ? buildContextCards(slide.key, perf) : [];
  const isFirst = activeSlide === 0;
  const isLast = activeSlide === SLIDES.length - 1;
  const prevColor = isFirst ? colors.mutedForeground : slide.accent;
  const nextColor = isLast ? colors.mutedForeground : slide.accent;

  const contextTitleMap: Record<string, string> = {
    diagnostico: 'Histórico de tentativas',
    fortes: 'Melhores disciplinas',
    criticos: 'Desempenho por disciplina',
    estudar: 'Prioridades de estudo',
    plano: 'Resumo e meta',
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      {header}

      {/* Score summary */}
      <View
        style={{
          flexShrink: 0,
          paddingHorizontal: 16,
          paddingVertical: 14,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        {/* Circular gauge — SVG donut */}
        <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE, flexShrink: 0 }}>
          <Svg width={GAUGE_SIZE} height={GAUGE_SIZE} style={{ position: 'absolute' }}>
            <Circle cx={38} cy={38} r={GAUGE_R} fill="none" stroke={colors.muted} strokeWidth={7} />
            <Circle
              cx={38}
              cy={38}
              r={GAUGE_R}
              fill="none"
              stroke={avgColor}
              strokeWidth={7}
              strokeDasharray={`${gaugeDash} ${GAUGE_CIRC}`}
              rotation={-90}
              origin="38, 38"
            />
          </Svg>
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: GAUGE_SIZE,
              height: GAUGE_SIZE,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 19, fontWeight: '900', lineHeight: 19, color: avgColor }}>
              {Math.round(avgPct)}%
            </Text>
            <Text
              style={{
                fontSize: 7,
                color: colors.mutedForeground,
                textTransform: 'uppercase',
                letterSpacing: 0.6,
              }}
            >
              média
            </Text>
          </View>
        </View>

        <View style={{ flex: 1, gap: 6, marginLeft: 10 }}>
          {/* Evolution badge */}
          {attempts > 1 ? (
            <View
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                borderRadius: 99,
                backgroundColor:
                  bestPct > avgPct ? 'hsla(0, 72%, 52%, 0.10)' : 'hsla(152, 60%, 38%, 0.10)',
                borderWidth: 1,
                borderColor:
                  bestPct > avgPct ? 'hsla(0, 72%, 52%, 0.25)' : 'hsla(152, 60%, 38%, 0.24)',
              }}
            >
              {bestPct > avgPct ? (
                <TrendingDown size={12} color="hsl(0, 72%, 52%)" />
              ) : (
                <TrendingUp size={12} color="hsl(152, 60%, 38%)" />
              )}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '800',
                  color: bestPct > avgPct ? 'hsl(0, 72%, 52%)' : 'hsl(152, 60%, 38%)',
                }}
              >
                {bestPct > avgPct
                  ? `Melhor: ${Math.round(bestPct)}%`
                  : `+${Math.round(avgPct - (bestPct < avgPct ? bestPct : avgPct * 0.85))}% de evolução`}
              </Text>
            </View>
          ) : (
            <View
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                borderRadius: 99,
                backgroundColor: `${colors.primary}12`,
                borderWidth: 1,
                borderColor: `${colors.primary}25`,
              }}
            >
              <Brain size={11} color={colors.primary} />
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primary }}>
                Primeira análise
              </Text>
            </View>
          )}

          {/* Mini stats */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                paddingVertical: 7,
                paddingHorizontal: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '900', color: pctColor(bestPct) }}>
                {Math.round(bestPct)}%
              </Text>
              <Text style={{ fontSize: 9, color: colors.mutedForeground, marginTop: 2 }}>
                Melhor
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                paddingVertical: 7,
                paddingHorizontal: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '900', color: colors.primary }}>
                {attempts}
              </Text>
              <Text style={{ fontSize: 9, color: colors.mutedForeground, marginTop: 2 }}>
                Tentativas
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                paddingVertical: 7,
                paddingHorizontal: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '900', color: colors.foreground }}>
                {timeSeconds > 0 ? formatTime(timeSeconds) : '—'}
              </Text>
              <Text style={{ fontSize: 9, color: colors.mutedForeground, marginTop: 2 }}>
                Tempo
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Section tabs — wrap in View to constrain height (horizontal ScrollView ignores height on Android) */}
      <View
        style={{
          flexShrink: 0,
          height: 54,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: 6,
            paddingHorizontal: 16,
            height: '100%',
            alignItems: 'center',
          }}
          style={{ flex: 1 }}
        >
          {SLIDES.map((sl, idx) => {
            const active = activeSlide === idx;
            const SIcon = sl.Icon;
            return (
              <Pressable
                key={sl.key}
                onPress={() => selectSlide(idx)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 13,
                  paddingVertical: 7,
                  borderRadius: 99,
                  borderWidth: 1.5,
                  borderColor: active ? sl.accent : colors.border,
                  backgroundColor: active ? sl.accent : 'transparent',
                }}
              >
                {({ pressed }: { pressed: boolean }) => (
                  <>
                    <SIcon
                      size={13}
                      color={active ? '#fff' : colors.mutedForeground}
                      strokeWidth={2}
                    />
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: '800',
                        color: active ? '#fff' : colors.mutedForeground,
                        opacity: pressed ? 0.7 : 1,
                      }}
                    >
                      {sl.label}
                    </Text>
                  </>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Reading card */}
      <ScrollView
        key={activeSlide}
        ref={scrollRef}
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 18,
            overflow: 'hidden',
            shadowColor: 'hsl(280, 60%, 40%)',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.15,
            shadowRadius: 16,
            elevation: 4,
          }}
        >
          {/* Color bar */}
          <View style={{ height: 4, backgroundColor: slide.accent }} />

          <View style={{ padding: 16 }}>
            {/* Slide header */}
            <View
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: slide.soft,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <SlideIcon size={19} color={slide.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '900', color: slide.accent }}>
                    {slide.label}
                  </Text>
                  <View
                    style={{
                      backgroundColor: colors.muted,
                      borderRadius: 99,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Text
                      style={{ fontSize: 10.5, fontWeight: '700', color: colors.mutedForeground }}
                    >
                      {activeSlide + 1}/{SLIDES.length}
                    </Text>
                  </View>
                </View>
                <Text
                  style={{
                    fontSize: 11.5,
                    fontStyle: 'italic',
                    color: colors.mutedForeground,
                    lineHeight: 16,
                  }}
                >
                  &quot;{slide.narration}&quot;
                </Text>
              </View>
            </View>

            {/* AI Content */}
            {isLoadingSlide || !content ? (
              <View style={{ paddingVertical: 32, alignItems: 'center', gap: 12 }}>
                <ActivityIndicator color={slide.accent} />
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                  Analisando seu desempenho...
                </Text>
              </View>
            ) : (
              <>
                {/* Principal insight box */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: 12,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    backgroundColor: slide.soft,
                    borderLeftWidth: 3,
                    borderLeftColor: slide.accent,
                    marginBottom: 16,
                  }}
                >
                  <Lightbulb
                    size={18}
                    color={slide.accent}
                    strokeWidth={2}
                    style={{ marginTop: 2, flexShrink: 0 } as any}
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: '900',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        color: slide.accent,
                        marginBottom: 5,
                      }}
                    >
                      Principal insight
                    </Text>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '600',
                        color: colors.foreground,
                        lineHeight: 18.5,
                      }}
                    >
                      {content
                        .split('\n')
                        .find((l) => l.trim())
                        ?.replace(/^[\-\•\*#]+\s*/, '')
                        .replace(/\*\*/g, '')
                        .trim()}
                    </Text>
                  </View>
                </View>

                {/* Body text */}
                <View style={{ gap: 0 }}>
                  {content
                    .split('\n')
                    .slice(1)
                    .map((line, i) => {
                      if (!line.trim()) return null;
                      const isBullet = /^[\-\•\*]\s/.test(line.trim());
                      const isHeading =
                        /^#{1,3}\s/.test(line.trim()) ||
                        (line.trim().length < 60 && line.trim().endsWith(':'));
                      const text = line
                        .replace(/^[\-\•\*#]+\s*/, '')
                        .replace(/:$/, '')
                        .replace(/\*\*/g, '')
                        .trim();
                      if (!text) return null;

                      if (isHeading) {
                        return (
                          <Text
                            key={i}
                            style={{
                              fontSize: 9.5,
                              fontWeight: '900',
                              textTransform: 'uppercase',
                              letterSpacing: 0.9,
                              color: colors.mutedForeground,
                              marginTop: 16,
                              marginBottom: 8,
                            }}
                          >
                            {text}
                          </Text>
                        );
                      }
                      if (isBullet) {
                        return (
                          <View
                            key={i}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'flex-start',
                              gap: 10,
                              paddingVertical: 5,
                            }}
                          >
                            <View
                              style={{
                                marginTop: 8,
                                width: 5,
                                height: 5,
                                borderRadius: 3,
                                backgroundColor: slide.accent,
                                flexShrink: 0,
                              }}
                            />
                            <Text
                              style={{
                                flex: 1,
                                fontSize: 13.5,
                                lineHeight: 20,
                                color: colors.foreground,
                                fontWeight: '400',
                              }}
                            >
                              {text}
                            </Text>
                          </View>
                        );
                      }
                      return (
                        <Text
                          key={i}
                          style={{
                            fontSize: 13.5,
                            lineHeight: 20,
                            color: colors.foreground,
                            marginVertical: 5,
                          }}
                        >
                          {text}
                        </Text>
                      );
                    })}
                </View>

                {/* Context cards */}
                {perf && (
                  <View
                    style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: '900',
                        textTransform: 'uppercase',
                        letterSpacing: 0.8,
                        color: colors.mutedForeground,
                        marginBottom: 8,
                      }}
                    >
                      {contextTitleMap[slide.key] ?? 'Seu desempenho'}
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 10, paddingBottom: 4 }}
                    >
                      {contextCards.map((c) => (
                        <View
                          key={c.title}
                          style={{
                            width: 132,
                            backgroundColor: colors.muted,
                            borderWidth: 1,
                            borderColor: colors.border,
                            borderRadius: 12,
                            padding: 10,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: '700',
                              color: colors.mutedForeground,
                              marginBottom: 6,
                            }}
                            numberOfLines={1}
                          >
                            {c.title}
                          </Text>
                          <Text
                            style={{
                              fontSize: 16,
                              fontWeight: '900',
                              color: c.color,
                              marginBottom: 5,
                            }}
                          >
                            {c.pct}%
                          </Text>
                          <View
                            style={{
                              height: 5,
                              backgroundColor: colors.border,
                              borderRadius: 5,
                              overflow: 'hidden',
                              marginBottom: 6,
                            }}
                          >
                            <View
                              style={{
                                height: '100%',
                                width: `${c.pct}%` as any,
                                backgroundColor: c.bar,
                                borderRadius: 5,
                              }}
                            />
                          </View>
                          <Text style={{ fontSize: 9, color: colors.mutedForeground }}>
                            {c.sub}
                          </Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Attribution footer */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    marginTop: 16,
                    paddingTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  }}
                >
                  <Sparkles size={11} color={colors.primary} strokeWidth={2} />
                  <Text style={{ fontSize: 9.5, color: colors.mutedForeground }}>
                    Gerado por Prof. Nexus · Inteligência Artificial
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Fixed footer: Anterior / dots / Próximo */}
      <View
        style={{
          flexShrink: 0,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable
          onPress={() => !isFirst && selectSlide(activeSlide - 1)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            height: 38,
            paddingHorizontal: 12,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: isFirst ? colors.border : slide.accent,
            backgroundColor: 'transparent',
          }}
        >
          {({ pressed }: { pressed: boolean }) => (
            <>
              <ArrowLeft
                size={14}
                color={pressed && !isFirst ? `${prevColor}88` : prevColor}
                strokeWidth={2.5}
              />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: pressed && !isFirst ? `${prevColor}88` : prevColor,
                }}
              >
                Anterior
              </Text>
            </>
          )}
        </Pressable>

        {/* Dot indicators */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {SLIDES.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => selectSlide(i)}
              hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
              style={{
                height: 7,
                width: i === activeSlide ? 22 : 7,
                borderRadius: 99,
                backgroundColor: i === activeSlide ? slide.accent : colors.border,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={() => !isLast && selectSlide(activeSlide + 1)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            height: 38,
            paddingHorizontal: 12,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: isLast ? colors.border : slide.accent,
            backgroundColor: 'transparent',
          }}
        >
          {({ pressed }: { pressed: boolean }) => (
            <>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: pressed && !isLast ? `${nextColor}88` : nextColor,
                }}
              >
                Próximo
              </Text>
              <ArrowRight
                size={14}
                color={pressed && !isLast ? `${nextColor}88` : nextColor}
                strokeWidth={2.5}
              />
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}
