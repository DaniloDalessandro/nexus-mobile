import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Check, X } from 'lucide-react-native';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GabaritoAnswer } from '@/types/participation';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const C_CORRECT = 'hsl(152, 60%, 38%)';
const C_WRONG = 'hsl(0, 84%, 60%)';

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
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={18} color="#fff" strokeWidth={2.2} />
            </Pressable>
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
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={18} color="#fff" strokeWidth={2.2} />
            </Pressable>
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
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={18} color="#fff" strokeWidth={2.2} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Gabarito</Text>
          </View>
        </LinearGradient>
        <EmptyState title="Gabarito não disponível" description="Você ainda não finalizou este simulado" />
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
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16, overflow: 'hidden' }}
      >
        {/* Glow */}
        <View style={{ position: 'absolute', top: -80, right: -50, width: 200, height: 200, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 100 }} pointerEvents="none" />

        {/* Back + title */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.8 : 1, flexShrink: 0,
            })}
          >
            <ChevronLeft size={18} color="#fff" strokeWidth={2.2} />
          </Pressable>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: -0.01 }} numberOfLines={1}>
              Gabarito
            </Text>
            {data.quiz_title && (
              <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 11, marginTop: 1 }} numberOfLines={1}>
                {data.quiz_title}
              </Text>
            )}
          </View>
        </View>

        {/* Stats cards */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', borderRadius: 12, padding: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{correctCount}</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>Corretas</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', borderRadius: 12, padding: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{wrongCount}</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>Erradas</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', borderRadius: 12, padding: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#fff' }}>{pct}%</Text>
            <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>Aproveitamento</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Filter tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingHorizontal: 18, paddingVertical: 10 }}
        style={{ flexShrink: 0, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border }}
      >
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={({ pressed }) => ({
                paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
                overflow: 'hidden',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              {active ? (
                <LinearGradient colors={GRAD_BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 99 }} />
              ) : null}
              <Text style={{
                fontSize: 12, fontWeight: '700',
                color: active ? '#fff' : colors.mutedForeground,
              }}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Question list */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28, gap: 10 }}
        showsVerticalScrollIndicator={false}
      >
        {answers.map((a: GabaritoAnswer, listIdx: number) => {
          const isCorrect = a.is_correct;
          const cardBorderColor = isCorrect ? `${C_CORRECT}50` : `${C_WRONG}50`;
          const cardBg = isCorrect ? `${C_CORRECT}06` : `${C_WRONG}06`;
          const statusColor = isCorrect ? C_CORRECT : C_WRONG;

          return (
            <View
              key={a.question_id}
              style={{
                borderWidth: 1.5, borderColor: cardBorderColor,
                backgroundColor: cardBg, borderRadius: 14,
                overflow: 'hidden',
              }}
            >
              {/* Card header */}
              <View style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: 13, paddingTop: 11, paddingBottom: 8,
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {/* Number badge */}
                  <View style={{
                    width: 24, height: 24, borderRadius: 8,
                    backgroundColor: statusColor,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    {isCorrect
                      ? <Check size={13} color="#fff" strokeWidth={2.5} />
                      : <X size={13} color="#fff" strokeWidth={2.5} />
                    }
                  </View>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                    Questão {a.question_order ?? listIdx + 1}
                  </Text>
                  {a.discipline_name && (
                    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>· {a.discipline_name}</Text>
                  )}
                </View>
                {/* Status badge */}
                <View style={{
                  paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                  backgroundColor: statusColor,
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#fff' }}>
                    {isCorrect ? 'Correta' : 'Errada'}
                  </Text>
                </View>
              </View>

              {/* Question content */}
              <View style={{ padding: 13 }}>
                {a.question_image && (
                  <ExpoImage
                    source={{ uri: a.question_image }}
                    style={{ width: '100%', height: 140, borderRadius: 10, marginBottom: 10 }}
                    contentFit="contain"
                  />
                )}

                <Text style={{ fontSize: 13, lineHeight: 19, color: colors.foreground, marginBottom: 12 }}>
                  {a.question_text}
                </Text>

                {/* Options */}
                <View style={{ gap: 6 }}>
                  {a.all_options.map((opt, oi) => {
                    const isRight = opt.is_correct;
                    const isUser = a.selected_option_id === opt.id;
                    const letter = OPTION_LETTERS[oi] ?? String(oi + 1);

                    let bg = colors.card;
                    let border = colors.border;
                    let letterBg = colors.muted;
                    let letterColor = colors.mutedForeground;
                    let textColor = colors.foreground;
                    let weight: '500' | '600' | '700' = '500';
                    let tag: string | null = null;
                    let tagColor = colors.mutedForeground;

                    if (isRight) {
                      bg = `${C_CORRECT}10`;
                      border = `${C_CORRECT}40`;
                      letterBg = C_CORRECT;
                      letterColor = '#fff';
                      textColor = colors.foreground;
                      weight = '700';
                      tag = 'Gabarito';
                      tagColor = C_CORRECT;
                    }
                    if (isUser && !isRight) {
                      bg = `${C_WRONG}08`;
                      border = `${C_WRONG}40`;
                      letterBg = C_WRONG;
                      letterColor = '#fff';
                      textColor = colors.foreground;
                      weight = '600';
                      tag = 'Sua resposta';
                      tagColor = C_WRONG;
                    }

                    return (
                      <View
                        key={opt.id}
                        style={{
                          flexDirection: 'row', alignItems: 'center', gap: 10,
                          padding: 10, borderRadius: 10,
                          borderWidth: 1.5, borderColor: border,
                          backgroundColor: bg,
                        }}
                      >
                        <View style={{
                          width: 26, height: 26, borderRadius: 8, flexShrink: 0,
                          backgroundColor: letterBg,
                          alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: letterColor }}>{letter}</Text>
                        </View>
                        <Text style={{ flex: 1, fontSize: 12.5, lineHeight: 17, fontWeight: weight, color: textColor }}>
                          {opt.text}
                        </Text>
                        {tag && (
                          <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, backgroundColor: `${tagColor}18` }}>
                            <Text style={{ fontSize: 9, fontWeight: '700', color: tagColor }}>{tag}</Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
