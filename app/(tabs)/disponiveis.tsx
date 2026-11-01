import { useState } from 'react';
import { View, Text, Pressable, RefreshControl, TextInput, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Check, X, Mail, Search } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SimuladosAPI } from '@/api/simulados';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { QuizInvite } from '@/types/quiz';
import { formatRelative } from '@/utils/date';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'pending' | 'accepted' | 'declined';

// gradient-brand-deep (header): 160deg purple → pink
const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;
const GRAD_RED = ['#dc2626', '#ef4444'] as const;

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

  const emptyText =
    filter === 'pending'
      ? 'Você não tem convites pendentes.'
      : filter === 'accepted'
        ? 'Nenhum convite aceito ainda.'
        : 'Nenhum convite recusado.';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header com gradiente deep + busca */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 20,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Radial glow */}
        <View
          style={{
            position: 'absolute',
            top: -30,
            right: -60,
            width: '70%',
            height: '200%',
            opacity: 0.4,
            backgroundColor: 'hsl(320, 90%, 62%)',
            borderRadius: 999,
            transform: [{ scaleX: 2 }, { scaleY: 1.2 }],
          }}
          pointerEvents="none"
        />
        <Text
          style={{
            fontSize: 22,
            fontWeight: '800',
            color: '#fff',
            letterSpacing: -0.2,
            marginBottom: 16,
          }}
        >
          Convites
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.5)',
            borderRadius: 12,
            paddingHorizontal: 14,
            height: 46,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 16,
            elevation: 4,
          }}
        >
          <Search size={17} color={colors.mutedForeground} strokeWidth={2} />
          <TextInput
            placeholder="Buscar por simulado..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              color: colors.foreground,
              fontSize: 14,
              padding: 0,
              margin: 0,
            }}
          />
        </View>
      </LinearGradient>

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
                backgroundColor: active ? '#6b38f2' : colors.muted,
                borderWidth: 1,
                borderColor: active ? '#6b38f2' : colors.border,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: active ? '#fff' : colors.mutedForeground,
                }}
              >
                {f.label}
              </Text>
              {count > 0 && (
                <View
                  style={{
                    minWidth: 18,
                    height: 18,
                    paddingHorizontal: 4,
                    borderRadius: 10,
                    backgroundColor: active ? 'rgba(255,255,255,0.25)' : colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '700',
                      color: active ? '#fff' : colors.mutedForeground,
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
        <ScrollView
          contentContainerStyle={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
            gap: 14,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={['#6b38f2']}
              tintColor="#6b38f2"
            />
          }
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: colors.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Mail size={40} color={colors.mutedForeground} strokeWidth={1.8} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
              Nenhum convite
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.mutedForeground,
                marginTop: 6,
                lineHeight: 20,
                textAlign: 'center',
              }}
            >
              {emptyText}
            </Text>
          </View>
        </ScrollView>
      ) : (
        <FlashList
          data={filtered}
          keyExtractor={(item: QuizInvite) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={['#6b38f2']}
              tintColor="#6b38f2"
            />
          }
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}
          renderItem={({ item }: { item: QuizInvite }) => (
            <View
              style={{
                backgroundColor: colors.card,
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: 'hsl(280, 60%, 40%)',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.12,
                shadowRadius: 16,
                elevation: 3,
                gap: 6,
              }}
            >
              <Pressable
                onPress={() => router.push(`/simulados/${item.quiz_id}/informacoes`)}
                accessibilityRole="button"
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '700',
                    color: colors.foreground,
                    lineHeight: 20,
                  }}
                >
                  {item.quiz_title}
                </Text>
              </Pressable>
              {item.quiz_banca_name || item.quiz_cargo ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                  {item.quiz_banca_name ? (
                    <View
                      style={{
                        backgroundColor: colors.muted,
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                      }}
                    >
                      <Text
                        style={{ fontSize: 11, fontWeight: '600', color: colors.mutedForeground }}
                      >
                        {item.quiz_banca_name}
                      </Text>
                    </View>
                  ) : null}
                  {item.quiz_cargo ? (
                    <View
                      style={{
                        backgroundColor: colors.muted,
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                      }}
                    >
                      <Text
                        style={{ fontSize: 11, fontWeight: '600', color: colors.mutedForeground }}
                      >
                        {item.quiz_cargo}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
              <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                Convidado por{' '}
                <Text style={{ fontWeight: '600', color: colors.foreground }}>
                  {item.creator_name}
                </Text>
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                {formatRelative(item.created_at)}
              </Text>

              {item.status === 'pending' ? (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                  <View style={{ flex: 1 }}>
                    <Pressable
                      onPress={() =>
                        respondMutation.mutate({
                          quizId: item.quiz_id,
                          inviteId: item.id,
                          action: 'accept',
                        })
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Aceitar convite"
                      disabled={respondMutation.isPending}
                    >
                      <LinearGradient
                        colors={GRAD_BRAND}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          height: 40,
                          borderRadius: 11,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          opacity: respondMutation.isPending ? 0.7 : 1,
                        }}
                      >
                        <Check size={15} color="#fff" strokeWidth={2.4} />
                        <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>
                          Aceitar
                        </Text>
                      </LinearGradient>
                    </Pressable>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Pressable
                      onPress={() =>
                        respondMutation.mutate({
                          quizId: item.quiz_id,
                          inviteId: item.id,
                          action: 'decline',
                        })
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Recusar convite"
                      disabled={respondMutation.isPending}
                    >
                      <LinearGradient
                        colors={GRAD_RED}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          height: 40,
                          borderRadius: 11,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          opacity: respondMutation.isPending ? 0.7 : 1,
                        }}
                      >
                        <X size={15} color="#fff" strokeWidth={2.4} />
                        <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>
                          Recusar
                        </Text>
                      </LinearGradient>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    alignSelf: 'flex-start',
                    marginTop: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    paddingHorizontal: 11,
                    paddingVertical: 5,
                    borderRadius: 99,
                    backgroundColor:
                      item.status === 'accepted' ? 'rgba(22,163,74,0.12)' : 'rgba(239,68,68,0.12)',
                  }}
                >
                  {item.status === 'accepted' ? (
                    <Check size={13} color="#16a34a" strokeWidth={2.6} />
                  ) : (
                    <X size={13} color={colors.destructive} strokeWidth={2.6} />
                  )}
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: item.status === 'accepted' ? '#16a34a' : colors.destructive,
                    }}
                  >
                    {item.status === 'accepted' ? 'Aceito' : 'Recusado'}
                  </Text>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}
