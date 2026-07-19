import { useState } from 'react';
import { View, Text, Pressable, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FlashList } from '@shopify/flash-list';
import { Plus, Search, BookOpen, Brain } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SimuladosAPI } from '@/api/simulados';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizActionsSheet } from '@/components/quiz/QuizActionsSheet';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useDebounce } from '@/hooks/useDebounce';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateQuizWithAiSheet } from '@/components/quiz/CreateQuizWithAiSheet';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

type Filter = 'all' | 'mine' | 'incorporated' | 'public';

export default function MeusSimuladosScreen() {
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [aiVisible, setAiVisible] = useState(false);
  const [selected, setSelected] = useState<MyQuiz | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const {
    data: allData,
    isLoading: allLoading,
    isFetching: allFetching,
    refetch: refetchAll,
    error: allError,
  } = useQuery({
    queryKey: ['simulados-list'],
    queryFn: () => SimuladosAPI.list(),
  });

  const {
    data: meusData,
    isLoading: meusLoading,
    isFetching: meusFetching,
    refetch: refetchMeus,
  } = useQuery({
    queryKey: ['meus-simulados'],
    queryFn: () => SimuladosAPI.meus(),
  });

  const isLoading = allLoading || meusLoading;
  const isFetching = allFetching || meusFetching;
  const error = allError;
  const refetch = () => {
    refetchAll();
    refetchMeus();
  };

  const data = (() => {
    let base: MyQuiz[] = [];
    if (filter === 'mine') base = (meusData ?? []).filter((q) => q.origin === 'mine');
    else if (filter === 'incorporated')
      base = (meusData ?? []).filter((q) => q.origin === 'incorporated');
    else if (filter === 'public') base = (allData ?? []).filter((q) => q.visibility === 'public');
    else base = allData ?? [];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      base = base.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(q) ||
          quiz.cargo?.toLowerCase().includes(q) ||
          quiz.orgao?.toLowerCase().includes(q),
      );
    }
    return base;
  })();

  const openMenu = (quiz: MyQuiz) => {
    setSelected(quiz);
    setSheetOpen(true);
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['simulados-list'] });
    queryClient.invalidateQueries({ queryKey: ['meus-simulados'] });
  };

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'incorporated', label: 'Participando' },
    { key: 'mine', label: 'Meus' },
    { key: 'public', label: 'Públicos' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header — gradient-brand-deep with Criar buttons + search */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 16,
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
            opacity: 0.5,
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
            marginBottom: 14,
          }}
        >
          Simulados
        </Text>

        {/* Criar buttons */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          <TouchableOpacity
            onPress={() => router.push('/simulados/criar')}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Criar simulado"
            style={{ flex: 1 }}
          >
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 9,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 12,
                shadowColor: 'hsl(290, 100%, 55%)',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.6,
                shadowRadius: 22,
                elevation: 6,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Plus size={18} color="#fff" strokeWidth={2.4} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Criar</Text>
                <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.72)' }}>Manual</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setAiVisible(true)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Criar simulado com IA"
            style={{ flex: 1 }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 9,
                backgroundColor: 'hsl(272, 62%, 44%)',
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 12,
                shadowColor: 'hsl(272, 62%, 44%)',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.6,
                shadowRadius: 22,
                elevation: 6,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Brain size={18} color="#fff" strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Criar IA</Text>
                <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.72)' }}>Upload PDF</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search */}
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
            placeholder="Buscar por título, banca, órgão..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, color: colors.foreground, fontSize: 14, padding: 0, margin: 0 }}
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
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: filter === f.key ? '#6b38f2' : colors.muted,
              borderWidth: 1,
              borderColor: filter === f.key ? '#6b38f2' : colors.border,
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
          icon={<BookOpen size={48} color={colors.mutedForeground} />}
          title="Erro ao carregar"
          description={(error as Error)?.message || 'Ocorreu um erro inesperado.'}
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={48} color={colors.mutedForeground} />}
          title="Nenhum simulado encontrado"
          description="Crie seu primeiro simulado ou explore os convites."
          actionLabel="Criar simulado"
          onAction={() => router.push('/simulados/criar')}
        />
      ) : (
        <FlashList
          data={data}
          keyExtractor={(item: MyQuiz) => item.id}
          renderItem={({ item }: { item: MyQuiz }) => (
            <QuizCard
              quiz={item}
              onPress={() => router.push(`/simulados/${item.id}/participar`)}
              onMenuPress={() => openMenu(item)}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              colors={['#6b38f2']}
              tintColor="#6b38f2"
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
      <CreateQuizWithAiSheet visible={aiVisible} onClose={() => setAiVisible(false)} />
    </View>
  );
}
