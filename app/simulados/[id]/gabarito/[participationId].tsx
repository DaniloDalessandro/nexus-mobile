import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Check, X, Image as ImageIcon } from 'lucide-react-native';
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

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'correct', label: 'Corretas' },
    { key: 'incorrect', label: 'Incorretas' },
    { key: 'unanswered', label: 'Sem resposta' },
  ];

  const items = data.items.filter((it) => {
    if (filter === 'all') return true;
    if (filter === 'correct') return it.is_correct;
    if (filter === 'incorrect') return !it.is_correct && it.user_option_id;
    if (filter === 'unanswered') return !it.user_option_id;
    return true;
  });

  return (
    <View className="flex-1 bg-background">
      <Header title="Gabarito" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-4 py-4 gap-4"
      >
        <Card className="items-center gap-1">
          <Text className="text-3xl font-bold text-primary">
            {formatPercent(data.percentage)}
          </Text>
          <Text className="text-muted-foreground">
            {data.score} de {data.total_points} pontos
          </Text>
        </Card>

        <View className="flex-row gap-3">
          <Pressable
            onPress={() => router.push(`/simulados/${id}/participar` as any)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#4338ca',
              borderRadius: 12,
              paddingVertical: 13,
              opacity: pressed ? 0.85 : 1,
            })}
            accessibilityRole="button"
            accessibilityLabel="Tentar novamente"
          >
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>
              Tentar novamente
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push(`/simulados/${id}/ranking` as any)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 12,
              paddingVertical: 13,
              borderWidth: 1,
              borderColor: '#4338ca',
              opacity: pressed ? 0.85 : 1,
            })}
            accessibilityRole="button"
            accessibilityLabel="Ver ranking"
          >
            <Text style={{ color: '#4338ca', fontWeight: '600', fontSize: 14 }}>
              Ver Ranking
            </Text>
          </Pressable>
        </View>

        <View className="flex-row flex-wrap gap-2">
          {filters.map((f) => (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="tab"
              className={`px-4 py-2.5 rounded-full ${
                filter === f.key ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  filter === f.key ? 'text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {items.map((it, idx) => (
          <Card key={it.question.id} className="gap-2">
            <View className="flex-row items-center gap-2">
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: it.is_correct
                    ? colors.success
                    : it.user_option_id
                    ? colors.destructive
                    : colors.muted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {it.is_correct ? (
                  <Check size={16} color="#fff" />
                ) : it.user_option_id ? (
                  <X size={16} color="#fff" />
                ) : (
                  <Text className="text-white text-xs">?</Text>
                )}
              </View>
              <Text className="text-sm text-muted-foreground">Questão {idx + 1}</Text>
            </View>

            {it.question.image && (
              <ExpoImage
                source={{ uri: it.question.image }}
                style={{ width: '100%', height: 160, borderRadius: 8 }}
                contentFit="contain"
              />
            )}

            <Text className="text-base text-foreground">{it.question.text}</Text>

            <View className="gap-1.5 mt-1">
              {it.options
                .sort((a, b) => a.order_index - b.order_index)
                .map((opt) => {
                  const isCorrect = opt.is_correct;
                  const isUserAnswer = it.user_option_id === opt.id;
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
      </ScrollView>
    </View>
  );
}
