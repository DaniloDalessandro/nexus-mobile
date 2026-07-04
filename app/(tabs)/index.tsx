import { useState } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Users, Trophy, Plus, Compass, ChevronRight, AlertTriangle, Brain } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SimuladosAPI } from '@/api/simulados';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { HomeSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateQuizWithAiSheet } from '@/components/quiz/CreateQuizWithAiSheet';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizActionsSheet } from '@/components/quiz/QuizActionsSheet';

function KPICard({
  title,
  value,
  icon: Icon,
  loading,
  accent,
  format,
}: {
  title: string;
  value: number | null | undefined;
  icon: React.ElementType;
  loading?: boolean;
  accent?: string;
  format?: 'number' | 'score';
}) {
  const { colors } = useColorScheme();
  const color = accent ?? colors.primary;
  const displayValue = format === 'score'
    ? `${Math.round(value ?? 0)}%`
    : formatNumber(value ?? 0);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 6,
        alignItems: 'center',
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: `${color}18`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={18} color={color} />
      </View>
      {loading ? (
        <Skeleton className="h-6 w-12" />
      ) : (
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.foreground }}>
          {displayValue}
        </Text>
      )}
      <Text style={{ fontSize: 11, color: colors.mutedForeground, fontWeight: '500', textAlign: 'center' }}>
        {title}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { profile, isCreator } = useAuth();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [aiVisible, setAiVisible] = useState(false);
  const [menuQuiz, setMenuQuiz] = useState<MyQuiz | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useQuery({
    queryKey: ['stats'],
    queryFn: () => SimuladosAPI.stats(),
  });

  const { data: meusSimulados, isLoading: meusLoading, error: meusError, refetch: refetchMeus } = useQuery({
    queryKey: ['meus-simulados'],
    queryFn: () => SimuladosAPI.meus(),
  });

  const recentes = (meusSimulados ?? []).slice(0, 3);

  const hasError = (statsError && !stats) || (meusError && !meusSimulados);
  const errorMessage = (statsError as any)?.message || (meusError as any)?.message || 'Tente novamente mais tarde.';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={statsLoading || meusLoading}
          onRefresh={() => { refetchStats(); refetchMeus(); }}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.primary,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 60,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>
              Olá, {profile?.first_name || 'Estudante'} 👋
            </Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: 'white' }}>
              Bem-vindo de volta!
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/perfil')}
            accessibilityRole="link"
            accessibilityLabel="Perfil"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <View
              style={{
                borderWidth: 2.5,
                borderColor: 'rgba(255,255,255,0.5)',
                borderRadius: 28,
                padding: 2,
              }}
            >
              <Avatar url={profile?.avatar_url} name={profile?.full_name} size={44} />
            </View>
          </Pressable>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: -40, gap: 20 }}>
        {hasError ? (
          <EmptyState
            icon={<AlertTriangle size={32} color={colors.mutedForeground} />}
            title="Erro ao carregar"
            description={errorMessage}
          />
        ) : (
          <>
            {/* KPI Grid */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <KPICard
                title="Simulados"
                value={stats?.total_quizzes}
                icon={BookOpen}
                loading={statsLoading}
                accent={colors.primary}
              />
              <KPICard
                title="Participantes"
                value={stats?.active_participants}
                icon={Users}
                loading={statsLoading}
                accent="#8b5cf6"
              />
              <KPICard
                title="Ativos"
                value={stats?.active_quizzes}
                icon={Trophy}
                loading={statsLoading}
                accent="#f59e0b"
              />
            </View>

            {/* Quick Actions */}
            <View style={{ gap: 10 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: colors.mutedForeground,
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                }}
              >
                Ações rápidas
              </Text>

              {isCreator && (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {/* Criar Simulado */}
                  <TouchableOpacity
                    onPress={() => router.push('/simulados/criar')}
                    activeOpacity={0.88}
                    accessibilityRole="button"
                    accessibilityLabel="Criar Simulado"
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      backgroundColor: colors.primary,
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <View
                      style={{
                        width: 40, height: 40, borderRadius: 11,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Plus size={20} color="white" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: 'white' }}>Criar</Text>
                      <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>Manual</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Criar com IA */}
                  <TouchableOpacity
                    onPress={() => setAiVisible(true)}
                    activeOpacity={0.88}
                    accessibilityRole="button"
                    accessibilityLabel="Criar Simulado com IA"
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      backgroundColor: '#7c3aed',
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <View
                      style={{
                        width: 40, height: 40, borderRadius: 11,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <Brain size={20} color="white" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: 'white' }}>Criar IA</Text>
                      <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>Upload PDF</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}

              <Pressable
                onPress={() => router.push('/(tabs)/disponiveis')}
                accessibilityRole="button"
                accessibilityLabel="Descobrir Simulados"
                style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
              >
                <View
                  style={{
                    borderRadius: 20,
                    backgroundColor: '#3730a3',
                    overflow: 'hidden',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}>
                        Descobrir Simulados
                      </Text>
                      <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 19 }}>
                        Explore concursos públicos disponíveis na plataforma
                      </Text>
                    </View>
                    <View
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 18,
                        backgroundColor: 'rgba(255,255,255,0.14)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Compass size={28} color="white" />
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      paddingHorizontal: 20,
                      paddingBottom: 16,
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' }}>
                      Explorar agora
                    </Text>
                    <ChevronRight size={13} color="rgba(255,255,255,0.7)" />
                  </View>
                </View>
              </Pressable>

            </View>

            {/* Recentes */}
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: colors.mutedForeground,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                  }}
                >
                  Meus simulados recentes
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/simulados')}
                  accessibilityRole="link"
                  accessibilityLabel="Ver todos"
                  style={{ paddingVertical: 6, paddingLeft: 12 }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>
                    Ver todos
                  </Text>
                </Pressable>
              </View>

              {meusLoading ? (
                <HomeSkeleton />
              ) : recentes.length === 0 ? (
                <EmptyState
                  icon={<BookOpen size={32} color={colors.mutedForeground} />}
                  title="Nenhum simulado ainda"
                  description="Crie seu primeiro simulado ou explore a aba Descobrir."
                  actionLabel={isCreator ? 'Criar simulado' : 'Descobrir'}
                  onAction={() =>
                    isCreator
                      ? router.push('/simulados/criar')
                      : router.push('/(tabs)/disponiveis')
                  }
                />
              ) : (
                <>
                  <View style={{ gap: 10 }}>
                    {recentes.map((quiz: MyQuiz) => (
                      <QuizCard
                        key={quiz.id}
                        quiz={quiz}
                        compact
                        onPress={() => router.push(`/simulados/${quiz.id}/informacoes`)}
                        onMenuPress={() => { setMenuQuiz(quiz); setMenuOpen(true); }}
                      />
                    ))}
                  </View>
                </>
              )}
            </View>
          </>
        )}
      </View>

      <QuizActionsSheet
        quiz={menuQuiz}
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onMutate={() => queryClient.invalidateQueries({ queryKey: ['meus-simulados'] })}
      />
      <CreateQuizWithAiSheet visible={aiVisible} onClose={() => setAiVisible(false)} />
    </ScrollView>
  );
}
