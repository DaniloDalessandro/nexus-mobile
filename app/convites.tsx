import { useState } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Check, X, Mail } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AppButton } from '@/components/ui/AppButton';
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

  const pendingCount = (data ?? []).filter((i) => i.status === 'pending').length;
  const acceptedCount = (data ?? []).filter((i) => i.status === 'accepted').length;
  const declinedCount = (data ?? []).filter((i) => i.status === 'declined').length;

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'pending', label: 'Pendentes', count: pendingCount },
    { key: 'accepted', label: 'Aceitos', count: acceptedCount },
    { key: 'declined', label: 'Recusados', count: declinedCount },
  ];

  return (
    <View className="flex-1 bg-background">
      <Header title="Convites Recebidos" />
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: colors.background,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === f.key }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: filter === f.key ? colors.primary : 'transparent',
              borderWidth: 1,
              borderColor: filter === f.key ? colors.primary : colors.mutedForeground + '55',
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: filter === f.key ? '#fff' : colors.mutedForeground,
              }}
            >
              {f.label}
            </Text>
            {f.count > 0 && (
              <View
                style={{
                  backgroundColor:
                    filter === f.key ? 'rgba(255,255,255,0.25)' : colors.primary + '22',
                  borderRadius: 10,
                  minWidth: 18,
                  height: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '700',
                    color: filter === f.key ? '#fff' : colors.primary,
                  }}
                >
                  {f.count}
                </Text>
              </View>
            )}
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
          contentContainerClassName="px-4 pb-6 gap-3"
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
          renderItem={({ item }: { item: QuizInvite }) => (
            <Card className="gap-2">
              <Text className="text-base font-semibold text-foreground">{item.quiz_title}</Text>
              <Text className="text-sm text-muted-foreground">
                Convidado por {item.creator_name}
              </Text>
              <Text className="text-xs text-muted-foreground">
                {formatRelative(item.created_at)}
              </Text>
              {item.status === 'pending' ? (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <AppButton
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
                    icon={({ size, color }) => <Check size={size} color={color} />}
                    style={{ flex: 1 }}
                    fullWidth={false}
                  >
                    Aceitar
                  </AppButton>
                  <AppButton
                    size="sm"
                    variant="destructive"
                    onPress={() =>
                      respondMutation.mutate({
                        quizId: item.quiz_id,
                        inviteId: item.id,
                        action: 'decline',
                      })
                    }
                    loading={respondMutation.isPending}
                    accessibilityLabel="Recusar convite"
                    icon={({ size, color }) => <X size={size} color={color} />}
                    style={{ flex: 1 }}
                    fullWidth={false}
                  >
                    Recusar
                  </AppButton>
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
