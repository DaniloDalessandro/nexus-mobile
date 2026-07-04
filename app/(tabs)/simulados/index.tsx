import { useState } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Plus, Search, BookOpen, AlertTriangle } from 'lucide-react-native';
import { SimuladosAPI } from '@/api/simulados';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizActionsSheet } from '@/components/quiz/QuizActionsSheet';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useDebounce } from '@/hooks/useDebounce';
import { MyQuiz } from '@/types/quiz';
import { useAuth } from '@/hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'all' | 'mine' | 'incorporated' | 'public';

export default function MeusSimuladosScreen() {
  const { isCreator } = useAuth();
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selected, setSelected] = useState<MyQuiz | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ['meus-simulados', debouncedSearch, filter],
    queryFn: async () => {
      const list = await SimuladosAPI.meus();
      let filtered = list;
      if (filter === 'public') filtered = filtered.filter((q) => q.visibility === 'public');
      else if (filter !== 'all') filtered = filtered.filter((q) => q.origin === filter);
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        filtered = filtered.filter(
          (quiz) =>
            quiz.title.toLowerCase().includes(q) ||
            quiz.cargo?.toLowerCase().includes(q) ||
            quiz.orgao?.toLowerCase().includes(q),
        );
      }
      return filtered;
    },
  });

  const openMenu = (quiz: MyQuiz) => {
    setSelected(quiz);
    setSheetOpen(true);
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['meus-simulados'] });
  };

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'mine', label: 'Meus' },
    { key: 'incorporated', label: 'Incorporados' },
    { key: 'public', label: 'Públicos' },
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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: 'white' }}>
            Meus Simulados
          </Text>
          {isCreator && (
            <Pressable
              onPress={() => router.push('/simulados/criar')}
              style={({ pressed }) => ({
                width: 44,
                height: 44,
                borderRadius: 13,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Criar simulado"
            >
              <Plus size={22} color="white" />
            </Pressable>
          )}
        </View>

        <Input
          placeholder="Buscar por título, cargo, órgão..."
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
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: filter === f.key ? colors.primary : colors.muted,
              borderWidth: 1,
              borderColor: filter === f.key ? colors.primary : colors.border,
            }}
            accessibilityRole="tab"
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: filter === f.key ? 'white' : colors.mutedForeground,
              }}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <QuizListSkeleton />
      ) : error && !data?.length ? (
        <EmptyState
          icon={<AlertTriangle size={48} color={colors.mutedForeground} />}
          title="Erro ao carregar"
          description={(error as Error)?.message || 'Ocorreu um erro inesperado.'}
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={48} color={colors.mutedForeground} />}
          title="Nenhum simulado encontrado"
          description="Crie seu primeiro simulado ou explore a aba Descobrir."
          actionLabel={isCreator ? 'Criar simulado' : 'Descobrir'}
          onAction={() =>
            isCreator
              ? router.push('/simulados/criar')
              : router.push('/(tabs)/disponiveis')
          }
        />
      ) : (
        <FlashList
          data={data}
          keyExtractor={(item: MyQuiz) => item.id}
          renderItem={({ item }: { item: MyQuiz }) => (
            <QuizCard
              quiz={item}
              onPress={() => router.push(`/simulados/${item.id}/informacoes`)}
              onMenuPress={() => openMenu(item)}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}

      <QuizActionsSheet
        quiz={selected}
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMutate={invalidate}
      />
    </View>
  );
}
