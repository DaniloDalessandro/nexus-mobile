import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Check, X } from 'lucide-react-native';
import { BackButton } from '@/components/layout/BackButton';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GabaritoAnswer } from '@/types/participation';

const GRAD_DEEP = ['hsl(260, 100%, 40%)', 'hsl(280, 100%, 50%)', 'hsl(320, 100%, 60%)'] as const;
const GRAD_BRAND = ['hsl(260, 100%, 65%)', 'hsl(320, 100%, 75%)'] as const;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const C_CORRECT = 'hsl(152, 60%, 38%)';
const C_WRONG = 'hsl(0, 84%, 60%)';
const C_PRIMARY = 'hsl(260, 100%, 65%)';

type Filter = 'all' | 'correct' | 'wrong';

export default function GabaritoScreen() {
  const { id, participationId } = useLocalSearchParams<{ id: string; participationId: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['gabarito', id, participationId],
    queryFn: () => ParticipationAPI.gabarito(id!, participationId!),
    enabled: !!id && !!participationId,
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BackButton variant="gradient" fallbackHref={`/simulados/${id}/informacoes`} />
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Gabarito</Text>
          </View>
        </LinearGradient>
        <QuizListSkeleton />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BackButton variant="gradient" fallbackHref={`/simulados/${id}/informacoes`} />
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Gabarito</Text>
          </View>
        </LinearGradient>
        <EmptyState
          title="Erro ao carregar gabarito"
          description={(error as any)?.message}
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BackButton variant="gradient" fallbackHref={`/simulados/${id}/informacoes`} />
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Gabarito</Text>
          </View>
        </LinearGradient>
        <EmptyState
          title="Gabarito não disponível"
          description="Você ainda não finalizou este simulado"
        />
      </View>
    );
  }

  const correctCount = data.correct_count;
  const wrongCount = data.wrong_count;
  const pct = Math.round(data.percentage);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: `Todas (${data.answers.length})` },
    { key: 'correct', label: `Corretas (${correctCount})` },
    { key: 'wrong', label: `Erradas (${wrongCount})` },
  ];

  const answers = data.answers.filter((a: GabaritoAnswer) => {
    if (filter === 'all') return true;
    if (filter === 'correct') return a.is_correct;
    if (filter === 'wrong') return !a.is_correct && a.answered;
    return true;
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header with gradient + stats */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 18,
          paddingBottom: 16,
          overflow: 'hidden',
        }}
      >
        {/* Glow */}
        <View
          style={{
            position: 'absolute',
            top: -80,
            right: -50,
            width: 200,
            height: 200,
            backgroundColor: 'rgba(255,255,255,0.16)',
            borderRadius: 100,
          }}
          pointerEvents="none"
        />
        {/* Grid texture */}
        <Svg
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          opacity={0.07}
          pointerEvents="none"
        >
          <Defs>
            <Pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <Line x1="0" y1="0" x2="40" y2="0" stroke="white" strokeWidth="1" />
              <Line x1="0" y1="0" x2="0" y2="40" stroke="white" strokeWidth="1" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#grid)" />
        </Svg>

        {/* Back + title */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <BackButton variant="gradient" fallbackHref={`/simulados/${id}/informacoes`} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{ color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: -0.01 }}
              numberOfLines={1}
            >
              Gabarito
            </Text>
            {data.quiz_title && (
              <Text
                style={{ color: 'rgba(255,255,255,0.72)', fontSize: 11, marginTop: 1 }}
                numberOfLines={1}
              >
                {data.quiz_title}
              </Text>
            )}
          </View>
        </View>

        {/* Stats cards */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.20)',
              borderRadius: 12,
              padding: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{correctCount}</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>
              Corretas
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.20)',
              borderRadius: 12,
              padding: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{wrongCount}</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>
              Erradas
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.20)',
              borderRadius: 12,
              padding: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{pct}%</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>
              Aproveitamento
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Filter tabs */}
      <View
        style={{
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
            paddingHorizontal: 18,
            paddingVertical: 10,
            alignItems: 'center',
          }}
          style={{ flex: 1 }}
        >
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              >
                {active ? (
                  <LinearGradient
                    colors={GRAD_BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderRadius: 99,
                      borderWidth: 1.5,
                      borderColor: 'transparent',
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>
                      {f.label}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderRadius: 99,
                      borderWidth: 1.5,
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                    }}
                  >
                    <Text
                      style={{ fontSize: 12, fontWeight: '700', color: colors.mutedForeground }}
                    >
                      {f.label}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Question list */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 14,
          paddingBottom: 28,
          gap: 10,
        }}
        showsVerticalScrollIndicator={false}
      >
        {answers.map((a: GabaritoAnswer, listIdx: number) => {
          const isCorrect = a.is_correct;
          const cardBorderColor = isCorrect ? 'hsla(152, 60%, 38%, 0.3)' : 'hsla(0, 84%, 60%, 0.3)';
          const cardBg = isCorrect ? 'hsla(152, 60%, 38%, 0.04)' : 'hsla(0, 84%, 60%, 0.04)';
          const badgeBg = isCorrect ? C_CORRECT : C_WRONG;
          const statusColor = isCorrect ? 'hsl(152, 60%, 30%)' : 'hsl(0, 70%, 46%)';
          const qNum = a.question_order ?? listIdx + 1;

          return (
            <View
              key={a.question_id}
              style={{
                borderWidth: 1.5,
                borderColor: cardBorderColor,
                backgroundColor: cardBg,
                borderRadius: 14,
                padding: 12,
              }}
            >
              {/* Header row: number | discipline pill | status text+icon */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 7,
                    backgroundColor: badgeBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#fff' }}>{qNum}</Text>
                </View>
                {a.discipline_name ? (
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 10,
                      fontWeight: '700',
                      paddingHorizontal: 9,
                      paddingVertical: 3,
                      borderRadius: 99,
                      backgroundColor: 'hsla(260, 100%, 65%, 0.10)',
                      color: C_PRIMARY,
                    }}
                    numberOfLines={1}
                  >
                    {a.discipline_name}
                  </Text>
                ) : (
                  <View style={{ flex: 1 }} />
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  {isCorrect ? (
                    <Check size={13} color={statusColor} strokeWidth={2.5} />
                  ) : (
                    <X size={13} color={statusColor} strokeWidth={2.5} />
                  )}
                  <Text style={{ fontSize: 11, fontWeight: '800', color: statusColor }}>
                    {isCorrect ? 'Correta' : 'Errada'}
                  </Text>
                </View>
              </View>

              {/* Question text */}
              <Text
                style={{
                  fontSize: 12.5,
                  lineHeight: 18,
                  fontWeight: '500',
                  color: colors.foreground,
                  marginBottom: 10,
                }}
              >
                {a.question_text}
              </Text>

              {/* Options */}
              <View style={{ gap: 5 }}>
                {a.all_options.map((opt, oi) => {
                  const isRight = opt.is_correct;
                  const isUser = a.selected_option_id === opt.id;
                  const letter = OPTION_LETTERS[oi] ?? String(oi + 1);

                  let bg = colors.card;
                  let border = colors.border;
                  let letterBg = colors.muted;
                  let letterColor = colors.mutedForeground;
                  let textColor: string = colors.foreground;
                  let weight: '500' | '600' | '700' = '500';
                  let tag: string | null = null;
                  let tagColor = 'hsl(152, 60%, 30%)';

                  if (isRight) {
                    bg = 'hsla(152, 60%, 38%, 0.10)';
                    border = 'hsla(152, 60%, 38%, 0.35)';
                    letterBg = C_CORRECT;
                    letterColor = '#fff';
                    weight = '700';
                    tag = 'Gabarito';
                    tagColor = 'hsl(152, 60%, 30%)';
                  }
                  if (isUser && !isRight) {
                    bg = 'hsla(0, 84%, 60%, 0.08)';
                    border = 'hsla(0, 84%, 60%, 0.35)';
                    letterBg = C_WRONG;
                    letterColor = '#fff';
                    weight = '600';
                    tag = 'Sua resposta';
                    tagColor = 'hsl(0, 70%, 46%)';
                  }

                  return (
                    <View
                      key={opt.id}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        paddingVertical: 7,
                        paddingHorizontal: 9,
                        borderRadius: 9,
                        borderWidth: 1,
                        borderColor: border,
                        backgroundColor: bg,
                      }}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          flexShrink: 0,
                          backgroundColor: letterBg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 10.5, fontWeight: '800', color: letterColor }}>
                          {letter}
                        </Text>
                      </View>
                      <Text
                        style={{
                          flex: 1,
                          fontSize: 11.5,
                          lineHeight: 15,
                          fontWeight: weight,
                          color: textColor,
                        }}
                      >
                        {opt.text}
                      </Text>
                      {tag && (
                        <Text
                          style={{ flexShrink: 0, fontSize: 9, fontWeight: '800', color: tagColor }}
                        >
                          {tag}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
