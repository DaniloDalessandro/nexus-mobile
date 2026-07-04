import { useState } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Check, X, Mail } from 'lucide-react-native';
import { SimuladosAPI } from '@/api/simulados';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { QuizInvite } from '@/types/quiz';
import { formatRelative } from '@/utils/date';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'pending' | 'accepted' | 'declined';

export default function ConvitesTabScreen() {
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('pending');
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['my-invites'],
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

  const all = data ?? [];
  const counts: Record<Filter, number> = {
    pending: all.filter((i) => i.status === 'pending').length,
    accepted: all.filter((i) => i.status === 'accepted').length,
    declined: all.filter((i) => i.status === 'declined').length,
  };
  const filtered = all.filter(
    (i) =>
      i.status === filter &&
      (!search.trim() || i.quiz_title.toLowerCase().includes(search.trim().toLowerCase())),
  );

  const filterLabels: { key: Filter; label: string }[] = [
    { key: 'pending', label: 'Pendentes' },
    { key: 'accepted', label: 'Aceitos' },
    { key: 'declined', label: 'Recusados' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.primary,
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '800', color: 'white', marginBottom: 16 }}>
          Convites
        </Text>
        <Input
          placeholder="Buscar por simulado..."
          value={search}
          onChangeText={setSearch}
          style={{
            backgroundColor: 'rgba(255,255,255,0.15)',
            borderColor: 'rgba(255,255,255,0.25)',
            color: 'white',
          }}
          placeholderTextColor="rgba(255,255,255,0.6)"
        />
      </View>

      {/* Filter tabs */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 20,
          paddingVertical: 12,
          gap: 8,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        {filterLabels.map((f) => {
          const active = filter === f.key;
          const count = counts[f.key];
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: active ? colors.primary : colors.muted,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: active ? 'white' : colors.mutedForeground,
                }}
              >
                {f.label}
              </Text>
              {count > 0 && (
                <View
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.25)' : colors.border,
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
                      color: active ? 'white' : colors.mutedForeground,
                    }}
                  >
                    {count}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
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
          description={
            filter === 'pending'
              ? 'Você não tem convites pendentes.'
              : filter === 'accepted'
              ? 'Nenhum convite aceito ainda.'
              : 'Nenhum convite recusado.'
          }
        />
      ) : (
        <FlashList
          data={filtered}
          keyExtractor={(item: QuizInvite) => item.id}
          estimatedItemSize={140}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }: { item: QuizInvite }) => (
            <Card style={{ gap: 6 }}>
              <Pressable
                onPress={() => router.push(`/simulados/${item.quiz_id}/informacoes`)}
                accessibilityRole="button"
              >
                <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
                  {item.quiz_title}
                </Text>
              </Pressable>
              <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                Convidado por {item.creator_name}
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                {formatRelative(item.created_at)}
              </Text>

              {item.status === 'pending' ? (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <View style={{ flex: 1 }}>
                    <Button
                      size="sm"
                      onPress={() =>
                        respondMutation.mutate({ quizId: item.quiz_id, inviteId: item.id, action: 'accept' })
                      }
                      loading={respondMutation.isPending}
                      accessibilityLabel="Aceitar convite"
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Check size={14} color={colors.primaryForeground} />
                        <Text style={{ color: colors.primaryForeground, fontWeight: '600' }}>Aceitar</Text>
                      </View>
                    </Button>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() =>
                        respondMutation.mutate({ quizId: item.quiz_id, inviteId: item.id, action: 'decline' })
                      }
                      loading={respondMutation.isPending}
                      accessibilityLabel="Recusar convite"
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <X size={14} color={colors.destructive} />
                        <Text style={{ color: colors.destructive, fontWeight: '600' }}>Recusar</Text>
                      </View>
                    </Button>
                  </View>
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
