import { View, Text, Pressable, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, Trophy, Plus, Compass, ChevronRight, TrendingUp, AlertTriangle } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SimuladosAPI } from '@/api/simulados';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { HomeSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber, formatPercent } from '@/utils/format';
import { formatDate } from '@/utils/date';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
        minWidth: '44%',
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 8,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          backgroundColor: `${color}18`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={19} color={color} />
      </View>
      {loading ? (
        <Skeleton className="h-7 w-16" />
      ) : (
        <Text style={{ fontSize: 26, fontWeight: '800', color: colors.foreground }}>
          {displayValue}
        </Text>
      )}
      <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }}>
        {title}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { profile, isCreator } = useAuth();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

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
          backgroundColor: '#4338ca',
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
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <KPICard
                title="Simulados"
                value={stats?.total_quizzes}
                icon={BookOpen}
                loading={statsLoading}
                accent="#6366f1"
              />
              <KPICard
                title="Participações"
                value={stats?.total_participations}
                icon={Users}
                loading={statsLoading}
                accent="#8b5cf6"
              />
              <KPICard
                title="Score médio"
                value={stats?.avg_score ? Math.round(stats.avg_score * 100) / 100 : null}
                icon={Trophy}
                loading={statsLoading}
                accent="#f59e0b"
                format="score"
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
                <Pressable
                  onPress={() => router.push('/simulados/criar')}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    backgroundColor: '#4338ca',
                    borderRadius: 16,
                    padding: 16,
                    opacity: pressed ? 0.9 : 1,
                    shadowColor: '#4338ca',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.35,
                    shadowRadius: 8,
                    elevation: 6,
                  })}
                  accessibilityRole="button"
                  accessibilityLabel="Criar Simulado"
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Plus size={22} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: 'white' }}>
                      Criar Simulado
                    </Text>
                    <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 1 }}>
                      Configure questões, prazo e acesso
                    </Text>
                  </View>
                  <ChevronRight size={18} color="rgba(255,255,255,0.7)" />
                </Pressable>
              )}

              <Pressable
                onPress={() => router.push('/(tabs)/disponiveis')}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                  opacity: pressed ? 0.85 : 1,
                })}
                accessibilityRole="button"
                accessibilityLabel="Descobrir"
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: `${colors.primary}15`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Compass size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                    Descobrir Simulados
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
                    Explore simulados públicos disponíveis
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.mutedForeground} />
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
                <View style={{ gap: 10 }}>
                  {recentes.map((quiz: MyQuiz) => (
                    <Pressable
                      key={quiz.id}
                      onPress={() => router.push(`/simulados/${quiz.id}/informacoes`)}
                      style={({ pressed }) => ({
                        backgroundColor: colors.card,
                        borderRadius: 16,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: colors.border,
                        opacity: pressed ? 0.85 : 1,
                        borderLeftWidth: quiz.nature_color ? 4 : 1,
                        borderLeftColor: quiz.nature_color ?? colors.border,
                        gap: 4,
                      })}
                      accessibilityRole="link"
                    >
                      <Text
                        style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}
                        numberOfLines={1}
                      >
                        {quiz.title}
                      </Text>
                      <Text
                        style={{ fontSize: 13, color: colors.mutedForeground }}
                        numberOfLines={1}
                      >
                        {quiz.cargo}{quiz.orgao ? ` · ${quiz.orgao}` : ''}
                      </Text>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 4,
                        }}
                      >
                        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                          {formatDate(quiz.created_at)}
                        </Text>
                        {quiz.my_last_participation ? (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <TrendingUp size={13} color={colors.success} />
                            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.success }}>
                              {formatPercent(quiz.my_last_participation.percentage)}
                            </Text>
                          </View>
                        ) : (
                          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                            {quiz.disciplines?.length ?? 0} disciplinas
                          </Text>
                        )}
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}
