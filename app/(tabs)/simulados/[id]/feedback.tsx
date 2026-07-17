import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  ChevronLeft, ChevronRight, Brain, Sparkles, Lightbulb,
  TrendingUp, TrendingDown, AlertTriangle, BookOpen, Zap, CheckCircle2,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/ui/EmptyState';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SimuladosAPI } from '@/api/simulados';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

interface Slide {
  key: string;
  label: string;
  Icon: React.ElementType;
  accent: string;
  soft: string;
  narration: string;
  prompt: string;
}

const SLIDES: Slide[] = [
  {
    key: 'diagnostico',
    label: 'Diagnóstico',
    Icon: Brain,
    accent: 'hsl(260, 90%, 58%)',
    soft: 'hsl(260, 90%, 58%, 0.10)',
    narration: 'Analisei todos os seus dados. Veja o panorama completo do seu desempenho.',
    prompt: 'Faça um diagnóstico geral resumido do meu desempenho neste simulado, destacando pontos positivos e negativos em no máximo 4 tópicos.',
  },
  {
    key: 'fortes',
    label: 'Pontos Fortes',
    Icon: CheckCircle2,
    accent: 'hsl(152, 60%, 38%)',
    soft: 'hsl(152, 60%, 45%, 0.12)',
    narration: 'Essas são as áreas onde você se destacou. Reconheça seus pontos positivos.',
    prompt: 'Liste meus pontos fortes neste simulado: disciplinas com melhor aproveitamento e habilidades que demonstrei.',
  },
  {
    key: 'criticos',
    label: 'Pontos Críticos',
    Icon: AlertTriangle,
    accent: 'hsl(0, 72%, 50%)',
    soft: 'hsl(0, 72%, 55%, 0.12)',
    narration: 'Atenção redobrada aqui. Esses pontos mais impactam sua nota.',
    prompt: 'Liste meus pontos críticos: onde mais errei, quais disciplinas/tópicos precisam de mais atenção e por quê.',
  },
  {
    key: 'estudar',
    label: 'O que Estudar',
    Icon: BookOpen,
    accent: 'hsl(38, 92%, 44%)',
    soft: 'hsl(38, 92%, 50%, 0.14)',
    narration: 'Guia de estudos personalizado com base nos seus erros específicos.',
    prompt: 'Com base nos meus erros neste simulado, liste os tópicos e disciplinas que devo estudar prioritariamente, do mais urgente ao menos urgente.',
  },
  {
    key: 'proximos',
    label: 'Próximos Passos',
    Icon: Zap,
    accent: 'hsl(200, 90%, 40%)',
    soft: 'hsl(200, 90%, 45%, 0.12)',
    narration: 'Ação é o que diferencia candidatos aprovados dos demais.',
    prompt: 'Quais são os próximos passos práticos e concretos que devo tomar para melhorar meu desempenho? Seja específico e objetivo.',
  },
];

function pctColor(p: number) {
  return p >= 70 ? 'hsl(152, 60%, 38%)' : p >= 50 ? 'hsl(38, 92%, 42%)' : 'hsl(0, 72%, 52%)';
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h${m.toString().padStart(2,'0')}m`;
  return `${m}min`;
}

export default function FeedbackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideContent, setSlideContent] = useState<Record<number, string>>({});

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const { data: perf, isLoading, error } = useQuery({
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
    if (!slideContent[idx] && !feedbackMutation.isPending) {
      feedbackMutation.mutate({ slideIdx: idx, prompt: SLIDES[idx].prompt });
    }
  };

  // Auto-load first slide when performance data arrives
  const [autoLoaded, setAutoLoaded] = useState(false);
  if (perf && !autoLoaded) {
    setAutoLoaded(true);
    if (!slideContent[0]) {
      feedbackMutation.mutate({ slideIdx: 0, prompt: SLIDES[0].prompt });
    }
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable onPress={() => router.back()} style={{ width: 34, height: 34, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={17} color="#fff" strokeWidth={2.2} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>Análise do Prof. Nexus</Text>
          </View>
        </LinearGradient>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable onPress={() => router.back()} style={{ width: 34, height: 34, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={17} color="#fff" strokeWidth={2.2} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>Análise do Prof. Nexus</Text>
          </View>
        </LinearGradient>
        <EmptyState title="Erro" description={(error as Error).message} actionLabel="Voltar" onAction={() => router.back()} />
      </View>
    );
  }

  const avgPct = perf?.percentage ?? 0;
  const bestPct = perf?.best_percentage ?? avgPct;
  const attempts = perf?.attempts ?? 1;
  const timeSeconds = perf?.time_used_seconds ?? 0;
  const avgColor = pctColor(avgPct);

  const slide = SLIDES[activeSlide];
  const SlideIcon = slide.Icon;
  const content = slideContent[activeSlide];
  const isLoadingSlide = feedbackMutation.isPending && !content;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 12, flexShrink: 0 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: 34, height: 34, borderRadius: 10,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.8 : 1, flexShrink: 0,
            })}
          >
            <ChevronLeft size={17} color="#fff" strokeWidth={2.2} />
          </Pressable>
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: '#fff' }}>Análise do Prof. Nexus</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.20)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 }}>
                <Sparkles size={9} color="#fff" strokeWidth={2} />
                <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>IA</Text>
              </View>
            </View>
            {quiz?.title && (
              <Text style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.70)', marginTop: 1 }} numberOfLines={1}>
                {quiz.title}
              </Text>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Score summary */}
      <View style={{
        flexShrink: 0, paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border,
        flexDirection: 'row', alignItems: 'center', gap: 14,
      }}>
        {/* Circular gauge */}
        <View style={{
          width: 76, height: 76, borderRadius: 38, flexShrink: 0,
          borderWidth: 6, borderColor: avgColor,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ fontSize: 18, fontWeight: '900', lineHeight: 22, color: avgColor }}>{avgPct.toFixed(0)}%</Text>
          <Text style={{ fontSize: 7, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.6 }}>média</Text>
        </View>

        <View style={{ flex: 1, gap: 6 }}>
          {/* Evolution badge */}
          {attempts > 1 ? (
            <View style={{
              alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5,
              paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99,
              backgroundColor: bestPct > avgPct ? 'hsl(152, 60%, 38%, 0.12)' : 'hsl(0, 72%, 52%, 0.10)',
              borderWidth: 1,
              borderColor: bestPct > avgPct ? 'hsl(152, 60%, 38%, 0.30)' : 'hsl(0, 72%, 52%, 0.25)',
            }}>
              {bestPct > avgPct
                ? <TrendingDown size={12} color="hsl(0, 72%, 52%)" />
                : <TrendingUp size={12} color="hsl(152, 60%, 38%)" />
              }
              <Text style={{
                fontSize: 11, fontWeight: '800',
                color: bestPct > avgPct ? 'hsl(0, 72%, 52%)' : 'hsl(152, 60%, 38%)',
              }}>
                {bestPct > avgPct ? `Melhor: ${bestPct.toFixed(0)}%` : `Evoluindo!`}
              </Text>
            </View>
          ) : (
            <View style={{
              alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5,
              paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99,
              backgroundColor: `${colors.primary}12`, borderWidth: 1, borderColor: `${colors.primary}25`,
            }}>
              <Brain size={11} color={colors.primary} />
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primary }}>Primeira análise</Text>
            </View>
          )}

          {/* Mini stats */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 6, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: pctColor(bestPct) }}>{bestPct.toFixed(0)}%</Text>
              <Text style={{ fontSize: 8, color: colors.mutedForeground, marginTop: 1 }}>Melhor</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 6, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: colors.primary }}>{attempts}</Text>
              <Text style={{ fontSize: 8, color: colors.mutedForeground, marginTop: 1 }}>Tentativas</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 6, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: colors.foreground }}>
                {timeSeconds > 0 ? formatTime(timeSeconds) : '—'}
              </Text>
              <Text style={{ fontSize: 8, color: colors.mutedForeground, marginTop: 1 }}>Tempo</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Section tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingHorizontal: 16, paddingVertical: 10 }}
        style={{ flexShrink: 0, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border }}
      >
        {SLIDES.map((sl, idx) => {
          const active = activeSlide === idx;
          const SIcon = sl.Icon;
          return (
            <Pressable
              key={sl.key}
              onPress={() => selectSlide(idx)}
              style={({ pressed }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 6,
                paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
                borderWidth: 1,
                borderColor: active ? sl.accent : colors.border,
                backgroundColor: active ? `${sl.accent}18` : colors.background,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <SIcon size={13} color={active ? sl.accent : colors.mutedForeground} strokeWidth={2} />
              <Text style={{ fontSize: 11, fontWeight: '800', color: active ? sl.accent : colors.mutedForeground }}>
                {sl.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Reading card */}
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{
          backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
          borderRadius: 18, overflow: 'hidden',
          shadowColor: 'hsl(280, 60%, 40%)', shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.15, shadowRadius: 16, elevation: 4,
        }}>
          {/* Color bar */}
          <View style={{ height: 4, backgroundColor: slide.accent }} />

          <View style={{ padding: 16 }}>
            {/* Slide header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <View style={{
                width: 34, height: 34, borderRadius: 10,
                backgroundColor: `${slide.accent}18`,
                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <SlideIcon size={18} color={slide.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 15, fontWeight: '900', color: slide.accent }}>{slide.label}</Text>
                  <View style={{ backgroundColor: colors.muted, borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 10, color: colors.mutedForeground }}>
                      {activeSlide + 1}/{SLIDES.length}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 11, fontStyle: 'italic', color: colors.mutedForeground, marginTop: 2, lineHeight: 15 }}>
                  "{slide.narration}"
                </Text>
              </View>
            </View>

            {/* Content */}
            {isLoadingSlide ? (
              <View style={{ paddingVertical: 32, alignItems: 'center', gap: 12 }}>
                <ActivityIndicator color={slide.accent} />
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Analisando seu desempenho...</Text>
              </View>
            ) : content ? (
              <>
                {/* Principal insight box */}
                <View style={{
                  flexDirection: 'row', alignItems: 'flex-start', gap: 10,
                  padding: 13, borderRadius: 12,
                  backgroundColor: `${slide.accent}12`,
                  borderLeftWidth: 3, borderLeftColor: slide.accent,
                  marginBottom: 16,
                }}>
                  <Lightbulb size={17} color={slide.accent} strokeWidth={2} style={{ marginTop: 1, flexShrink: 0 } as any} />
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: 8.5, fontWeight: '900', textTransform: 'uppercase',
                      letterSpacing: 0.8, color: slide.accent, marginBottom: 3,
                    }}>Principal insight</Text>
                    <Text style={{ fontSize: 12.5, fontWeight: '600', color: colors.foreground, lineHeight: 17 }}>
                      {content.split('\n')[0].replace(/^[\-\•\*]\s*/, '').trim()}
                    </Text>
                  </View>
                </View>

                {/* Body text */}
                <View style={{ gap: 6 }}>
                  {content.split('\n').slice(1).map((line, i) => {
                    if (!line.trim()) return null;
                    const isBullet = /^[\-\•\*]\s/.test(line.trim());
                    const isHeading = /^#{1,3}\s/.test(line.trim()) || (line.trim().length < 50 && line.trim().endsWith(':'));
                    const text = line.replace(/^[\-\•\*#]\s*/, '').replace(/:$/, '').trim();
                    if (!text) return null;

                    if (isHeading) {
                      return (
                        <Text key={i} style={{
                          fontSize: 9, fontWeight: '900', textTransform: 'uppercase',
                          letterSpacing: 0.8, color: colors.mutedForeground,
                          marginTop: 14, marginBottom: 8,
                        }}>
                          {text}
                        </Text>
                      );
                    }

                    if (isBullet) {
                      return (
                        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 5 }}>
                          <View style={{ marginTop: 7, width: 5, height: 5, borderRadius: 3, backgroundColor: slide.accent, flexShrink: 0 }} />
                          <Text style={{ flex: 1, fontSize: 13, lineHeight: 19, color: colors.foreground }}>{text}</Text>
                        </View>
                      );
                    }

                    return (
                      <Text key={i} style={{ fontSize: 13, lineHeight: 19, color: colors.foreground, marginVertical: 4 }}>
                        {text}
                      </Text>
                    );
                  })}
                </View>
              </>
            ) : (
              <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Toque para carregar a análise deste tópico.</Text>
              </View>
            )}

            {/* Prev/Next navigation */}
            <View style={{
              flexDirection: 'row', gap: 8, marginTop: 20,
              paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border,
            }}>
              <Pressable
                onPress={() => selectSlide(Math.max(0, activeSlide - 1))}
                disabled={activeSlide === 0}
                style={({ pressed }) => ({
                  flex: 1, height: 38, borderRadius: 10,
                  borderWidth: 1, borderColor: colors.border,
                  backgroundColor: colors.background,
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                  opacity: activeSlide === 0 ? 0.35 : pressed ? 0.75 : 1,
                })}
              >
                <ChevronLeft size={14} color={colors.foreground} strokeWidth={2.2} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground }}>Anterior</Text>
              </Pressable>

              <Pressable
                onPress={() => selectSlide(Math.min(SLIDES.length - 1, activeSlide + 1))}
                disabled={activeSlide === SLIDES.length - 1}
                style={({ pressed }) => ({
                  flex: 1.3, height: 38, borderRadius: 10, overflow: 'hidden',
                  opacity: activeSlide === SLIDES.length - 1 ? 0.35 : pressed ? 0.85 : 1,
                })}
              >
                <LinearGradient
                  colors={GRAD_BRAND}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 10 }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Próximo</Text>
                  <ChevronRight size={14} color="#fff" strokeWidth={2.2} />
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
