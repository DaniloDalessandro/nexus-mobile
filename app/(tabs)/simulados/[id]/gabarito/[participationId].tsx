import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Check, X, RotateCcw, BarChart2, Brain } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Image as ExpoImage } from 'expo-image';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { GabaritoAnswer } from '@/types/participation';

type Filter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export default function GabaritoScreen() {
  const { id, participationId } = useLocalSearchParams<{
    id: string;
    participationId: string;
  }>();
  const { colors } = useColorScheme();
  const [filter, setFilter] = useState<Filter>('all');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['gabarito', id, participationId],
    queryFn: () => ParticipationAPI.gabarito(id!, participationId!),
    enabled: !!id && !!participationId,
  });

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Gabarito" />
        <QuizListSkeleton />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Gabarito" />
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
      <View className="flex-1 bg-background">
        <Header title="Gabarito" />
        <EmptyState
          title="Gabarito não disponível"
          description="Você ainda não finalizou este simulado"
        />
      </View>
    );
  }

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: data.answers.length },
    { key: 'correct', label: 'Corretas', count: data.correct_count },
    { key: 'incorrect', label: 'Incorretas', count: data.wrong_count },
    { key: 'unanswered', label: 'Sem resposta', count: data.unanswered_count },
  ];

  const answers = data.answers.filter((a: GabaritoAnswer) => {
    if (filter === 'all') return true;
    if (filter === 'correct') return a.is_correct;
    if (filter === 'incorrect') return !a.is_correct && a.answered;
    if (filter === 'unanswered') return !a.answered;
    return true;
  });

  const pct = data.percentage;
  const heroColor =
    pct >= 70 ? colors.success : pct >= 50 ? colors.warning : colors.destructive;

  return (
    <View className="flex-1 bg-background">
      <Header title="Gabarito" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Result hero */}
        <View
          style={{
            backgroundColor: heroColor,
            paddingVertical: 24,
            paddingHorizontal: 20,
            alignItems: 'center',
            gap: 8,
          }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: 'rgba(255,255,255,0.22)',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 4,
            }}
          >
            <Text style={{ fontSize: 26, fontWeight: '900', color: 'white' }}>
              {formatPercent(pct)}
            </Text>
          </View>
          <Text style={{ fontSize: 16, fontWeight: '700', color: 'white' }}>
            {pct >= 70 ? 'Ótimo desempenho!' : pct >= 50 ? 'Bom resultado!' : 'Continue praticando!'}
          </Text>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.82)' }}>
            {data.score} de {data.total_points} pontos
          </Text>
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 4 }}>
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: 'white' }}>{data.correct_count}</Text>
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>Corretas</Text>
            </View>
            <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.3)' }} />
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: 'white' }}>{data.wrong_count}</Text>
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>Erradas</Text>
            </View>
            <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.3)' }} />
            <View style={{ alignItems: 'center', gap: 2 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: 'white' }}>{data.unanswered_count}</Text>
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>Sem resp.</Text>
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={{ gap: 10, padding: 16 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => router.push(`/simulados/${id}/participar` as any)}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                backgroundColor: colors.primary,
                borderRadius: 12,
                paddingVertical: 13,
                opacity: pressed ? 0.82 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Tentar novamente"
            >
              <RotateCcw size={15} color="white" />
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>
                Tentar novamente
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push(`/simulados/${id}/ranking` as any)}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                borderRadius: 12,
                paddingVertical: 13,
                borderWidth: 1.5,
                borderColor: colors.primary,
                opacity: pressed ? 0.82 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Ver ranking"
            >
              <BarChart2 size={15} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 14 }}>
                Ver Ranking
              </Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => router.push(`/simulados/${id}/feedback` as any)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              borderRadius: 12,
              paddingVertical: 13,
              backgroundColor: 'hsl(272, 62%, 44%)',
              opacity: pressed ? 0.82 : 1,
            })}
            accessibilityRole="button"
            accessibilityLabel="Análise de Desempenho com IA"
          >
            <Brain size={16} color="white" />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>
              Análise de Desempenho com IA
            </Text>
          </Pressable>
        </View>

        {/* Filter tabs */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, marginBottom: 12 }}>
          {filters.map((f) => (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="tab"
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: filter === f.key ? colors.primary : colors.muted,
                opacity: pressed ? 0.8 : 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
              })}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: filter === f.key ? 'white' : colors.mutedForeground,
                }}
              >
                {f.label}
              </Text>
              <View
                style={{
                  backgroundColor: filter === f.key ? 'rgba(255,255,255,0.25)' : `${colors.mutedForeground}20`,
                  borderRadius: 10,
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '700', color: filter === f.key ? 'white' : colors.mutedForeground }}>
                  {f.count}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Answer cards */}
        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {answers.map((a: GabaritoAnswer, idx: number) => (
            <Card key={a.question_id} className="gap-2">
              <View className="flex-row items-center gap-2">
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: a.is_correct
                      ? colors.success
                      : a.answered
                      ? colors.destructive
                      : colors.muted,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {a.is_correct ? (
                    <Check size={16} color="#fff" />
                  ) : a.answered ? (
                    <X size={16} color="#fff" />
                  ) : (
                    <Text style={{ color: colors.mutedForeground, fontSize: 11, fontWeight: '700' }}>?</Text>
                  )}
                </View>
                <Text className="text-sm text-muted-foreground">Questão {a.question_order ?? idx + 1}</Text>
                {a.discipline_name && (
                  <Text className="text-xs text-muted-foreground">· {a.discipline_name}</Text>
                )}
              </View>

              {a.question_image && (
                <ExpoImage
                  source={{ uri: a.question_image }}
                  style={{ width: '100%', height: 160, borderRadius: 8 }}
                  contentFit="contain"
                />
              )}

              <Text className="text-base text-foreground">{a.question_text}</Text>

              <View className="gap-1.5 mt-1">
                {a.all_options.map((opt) => {
                  const isCorrect = opt.is_correct;
                  const isUserAnswer = a.selected_option_id === opt.id;
                  return (
                    <View
                      key={opt.id}
                      className={cn(
                        'flex-row items-center gap-2 p-2.5 rounded-lg border',
                        isCorrect
                          ? 'border-success bg-success/10'
                          : isUserAnswer
                          ? 'border-destructive bg-destructive/10'
                          : 'border-border bg-card',
                      )}
                    >
                      <View className="flex-1">
                        <Text
                          className={cn(
                            'text-sm',
                            isCorrect
                              ? 'text-success font-semibold'
                              : isUserAnswer
                              ? 'text-destructive font-semibold'
                              : 'text-foreground',
                          )}
                        >
                          {opt.text}
                        </Text>
                      </View>
                      {isCorrect && <Badge variant="success">Correta</Badge>}
                      {isUserAnswer && !isCorrect && (
                        <Badge variant="destructive">Sua resposta</Badge>
                      )}
                    </View>
                  );
                })}
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
