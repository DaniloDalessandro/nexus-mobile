import { useState } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Plus, Compass, AlertTriangle } from 'lucide-react-native';
import { SimuladosAPI } from '@/api/simulados';
import { QuizCard } from '@/components/quiz/QuizCard';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DisponiveisScreen() {
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ['disponiveis', debouncedSearch, page],
    queryFn: () =>
      SimuladosAPI.disponiveis({ q: debouncedSearch || undefined, page }),
  });

  const items: MyQuiz[] = Array.isArray(data) ? data : data?.results ?? [];

  const incorporateMutation = useMutation({
    mutationFn: (id: string) => SimuladosAPI.incorporate(id),
    onSuccess: () => {
      toastSuccess('Incorporado', 'Simulado adicionado aos seus');
      queryClient.invalidateQueries({ queryKey: ['disponiveis'] });
      queryClient.invalidateQueries({ queryKey: ['meus-simulados'] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: '#4338ca',
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '800', color: 'white', marginBottom: 14 }}>
          Descobrir
        </Text>
        <Input
          placeholder="Buscar simulados públicos..."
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

      {isLoading ? (
        <QuizListSkeleton />
      ) : error ? (
        <EmptyState
          icon={<AlertTriangle size={48} color={colors.mutedForeground} />}
          title="Erro ao carregar"
          description="Não foi possível carregar os simulados. Tente novamente."
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Compass size={48} color={colors.mutedForeground} />}
          title="Nenhum simulado público"
          description="Ainda não há simulados publicados para descobrir."
        />
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item: MyQuiz) => item.id}
          renderItem={({ item }: { item: MyQuiz }) => (
            <View style={{ gap: 6 }}>
              <QuizCard
                quiz={item}
                onPress={() => router.push(`/simulados/${item.id}/informacoes`)}
              />
              {item.origin !== 'mine' && (
                <Pressable
                  onPress={() => incorporateMutation.mutate(item.id)}
                  disabled={incorporateMutation.isPending}
                  style={({ pressed }) => ({
                    alignSelf: 'flex-end',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    backgroundColor: `${colors.primary}15`,
                    borderRadius: 20,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    opacity: pressed || incorporateMutation.isPending ? 0.7 : 1,
                  })}
                  accessibilityRole="button"
                  accessibilityLabel={`Incorporar ${item.title}`}
                >
                  <Plus size={14} color={colors.primary} />
                  <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 13 }}>
                    Incorporar
                  </Text>
                </Pressable>
              )}
            </View>
          )}
          estimatedItemSize={200}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={['#4338ca']}
              tintColor="#4338ca"
            />
          }
          onEndReached={() => setPage((p) => p + 1)}
          onEndReachedThreshold={0.3}
        />
      )}
    </View>
  );
}
