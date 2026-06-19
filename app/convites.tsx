import { useState } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Check, X, Mail } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { QuizInvite } from '@/types/quiz';
import { formatRelative } from '@/utils/date';

type Filter = 'pending' | 'accepted' | 'declined';

export default function ConvitesScreen() {
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>('pending');

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['my-invites', filter],
    queryFn: () => SimuladosAPI.myInvites(),
  });

  const respondMutation = useMutation({
    mutationFn: (vars: { quizId: string; inviteId: string; action: 'accept' | 'decline' }) =>
      SimuladosAPI.respondInvite(vars.quizId, vars.inviteId, vars.action),
    onSuccess: (_data, vars) => {
      toastSuccess(vars.action === 'accept' ? 'Convite aceito' : 'Convite recusado');
      queryClient.invalidateQueries({ queryKey: ['my-invites'] });
      queryClient.invalidateQueries({ queryKey: ['meus-simulados'] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const filtered = (data ?? []).filter((i) => {
    if (filter === 'pending') return i.status === 'pending';
    if (filter === 'accepted') return i.status === 'accepted';
    if (filter === 'declined') return i.status === 'declined';
    return true;
  });

  const filters: { key: Filter; label: string }[] = [
    { key: 'pending', label: 'Pendentes' },
    { key: 'accepted', label: 'Aceitos' },
    { key: 'declined', label: 'Recusados' },
  ];

  return (
    <View className="flex-1 bg-background">
      <Header title="Convites Recebidos" />
      <View className="px-4 py-3 flex-row gap-2 bg-background">
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            accessibilityRole="tab"
            className={`px-3 py-1.5 rounded-full ${filter === f.key ? 'bg-primary' : 'bg-muted'}`}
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

      {isLoading ? (
        <QuizListSkeleton />
      ) : isError ? (
        <EmptyState
          title="Erro ao carregar convites"
          description={(error as any)?.message}
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Mail size={48} color={colors.mutedForeground} />}
          title="Nenhum convite"
          description="Novos convites aparecerão aqui."
        />
      ) : (
        <FlashList
          data={filtered}
          keyExtractor={(item: QuizInvite) => item.id}
          estimatedItemSize={120}
          contentContainerClassName="px-4 pb-6 gap-3"
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
          renderItem={({ item }: { item: QuizInvite }) => (
            <Card className="gap-2">
              <Text className="text-base font-semibold text-foreground">{item.quiz_title}</Text>
              <Text className="text-sm text-muted-foreground">
                Convidado por {item.inviter_name}
              </Text>
              <Text className="text-xs text-muted-foreground">
                {formatRelative(item.created_at)}
              </Text>
              {item.status === 'pending' ? (
                <View className="flex-row gap-2 mt-1">
                  <Button
                    size="sm"
                    onPress={() =>
                      respondMutation.mutate({
                        quizId: item.quiz_id,
                        inviteId: item.id,
                        action: 'accept',
                      })
                    }
                    loading={respondMutation.isPending}
                    accessibilityLabel="Aceitar convite"
                  >
                    <View className="flex-row items-center gap-1">
                      <Check size={14} color={colors.primaryForeground} />
                      <Text className="text-primary-foreground font-semibold">Aceitar</Text>
                    </View>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onPress={() =>
                      respondMutation.mutate({
                        quizId: item.quiz_id,
                        inviteId: item.id,
                        action: 'decline',
                      })
                    }
                    loading={respondMutation.isPending}
                    accessibilityLabel="Recusar convite"
                  >
                    <View className="flex-row items-center gap-1">
                      <X size={14} color={colors.destructive} />
                      <Text className="text-destructive font-semibold">Recusar</Text>
                    </View>
                  </Button>
                </View>
              ) : (
                <Badge variant={item.status === 'accepted' ? 'success' : 'destructive'}>
                  {item.status === 'accepted' ? 'Aceito' : 'Recusado'}
                </Badge>
              )}
            </Card>
          )}
        />
      )}
    </View>
  );
}
