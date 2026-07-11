import { useState } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Users, Trophy, Plus, ChevronRight, AlertTriangle, Brain, Calendar, Play, MoreVertical, Compass, BookMarked, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SimuladosAPI } from '@/api/simulados';
import { StudyPlanAPI } from '@/api/studyPlan';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { HomeSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateQuizWithAiSheet } from '@/components/quiz/CreateQuizWithAiSheet';
import { QuizActionsSheet } from '@/components/quiz/QuizActionsSheet';

// gradient-brand-deep (header): 160deg purple → pink
const GRAD_DEEP = ['#1e1060', '#3b1482', '#7a1abf', '#c22878'] as const;
// gradient-brand (buttons): purple → magenta → pink
const GRAD_BRAND = ['#6b38f2', '#c825d0', '#e83890'] as const;

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function KPICard({
  title,
  value,
  icon: Icon,
  loading,
  accent,
}: {
  title: string;
  value: number | null | undefined;
  icon: React.ElementType;
  loading?: boolean;
  accent?: string;
}) {
  const { colors } = useColorScheme();
  const color = accent ?? '#6b38f2';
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
        shadowColor: '#7a1abf',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 4,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: color + '22',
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
          {formatNumber(value ?? 0)}
        </Text>
      )}
      <Text style={{ fontSize: 11, color: colors.mutedForeground, fontWeight: '500', textAlign: 'center' }}>
        {title}
      </Text>
    </View>
  );
}

function RecentQuizCard({
  quiz,
  onMenuPress,
}: {
  quiz: MyQuiz;
  onMenuPress: () => void;
}) {
  const { colors } = useColorScheme();
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        padding: 15,
      }}
    >
      {/* Top row: badges + menu */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 9 }}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 }}>
          {quiz.nature_name ? (
            <View style={{ backgroundColor: '#f0eef9', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>{quiz.nature_name}</Text>
            </View>
          ) : null}
          {(quiz.banca_sigla || quiz.banca_name) ? (
            <View style={{ backgroundColor: 'rgba(107,56,242,0.1)', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#6b38f2' }}>
                {quiz.banca_sigla || quiz.banca_name}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <View style={{ backgroundColor: '#f1f3f9', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: colors.mutedForeground }}>{quiz.question_count}Q</Text>
          </View>
          <TouchableOpacity
            onPress={onMenuPress}
            activeOpacity={0.7}
            style={{ width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}
          >
            <MoreVertical size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Title */}
      <Text style={{ fontSize: 14, fontWeight: '700', lineHeight: 19, color: colors.foreground }} numberOfLines={2}>
        {quiz.title}
      </Text>

      {/* Bottom: date + Participar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Calendar size={13} color={colors.mutedForeground} />
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
            {quiz.end_date ? `Até ${formatDate(quiz.end_date)}` : quiz.is_indeterminate ? 'Sem prazo' : '—'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push(`/simulados/${quiz.id}/participar` as any)}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={GRAD_BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 36,
              paddingHorizontal: 16,
              borderRadius: 11,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Play size={13} color="#fff" fill="#fff" />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Participar</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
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

  const { data: planos } = useQuery({
    queryKey: ['planos-estudos'],
    queryFn: () => StudyPlanAPI.list(),
    staleTime: 60_000,
  });

  const activePlans = (planos ?? []).filter((p) => p.progress_pct < 100);

  const recentes = (meusSimulados ?? []).slice(0, 3);
  const hasError = (statsError && !stats) || (meusError && !meusSimulados);
  const errorMessage = (statsError as any)?.message || (meusError as any)?.message || 'Tente novamente mais tarde.';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f6f7fb' }}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={statsLoading || meusLoading}
          onRefresh={() => { refetchStats(); refetchMeus(); }}
          colors={['#6b38f2']}
          tintColor="#6b38f2"
        />
      }
    >
      {/* Header com gradiente deep purple → pink */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.3, y: 1 }}
        end={{ x: 0.7, y: 0 }}
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 60,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>
              {`Olá, ${profile?.first_name || 'Estudante'} 👋`}
            </Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
              Bem-vindo de volta!
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/perfil')}
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <View style={{ borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 28, padding: 2 }}>
              <Avatar url={profile?.avatar_url} name={profile?.full_name} size={44} />
            </View>
          </Pressable>
        </View>
      </LinearGradient>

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
              <KPICard title="Simulados" value={stats?.total_quizzes} icon={BookOpen} loading={statsLoading} accent="#6b38f2" />
              <KPICard title="Participantes" value={stats?.active_participants} icon={Users} loading={statsLoading} accent="#c825d0" />
              <KPICard title="Ativos" value={stats?.active_quizzes} icon={Trophy} loading={statsLoading} accent="#f59e0b" />
            </View>

            {/* Quick Actions */}
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.mutedForeground, letterSpacing: 1, textTransform: 'uppercase' }}>
                Ações rápidas
              </Text>

              {isCreator && (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {/* Criar Manual */}
                  <TouchableOpacity
                    onPress={() => router.push('/simulados/criar')}
                    activeOpacity={0.88}
                    style={{ flex: 1 }}
                  >
                    <LinearGradient
                      colors={GRAD_BRAND}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 16 }}
                    >
                      <View style={{ width: 40, height: 40, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                        <Plus size={20} color="#fff" />
                      </View>
                      <View>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: '#fff' }}>Criar</Text>
                        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>Manual</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Criar com IA */}
                  <TouchableOpacity
                    onPress={() => setAiVisible(true)}
                    activeOpacity={0.88}
                    style={{ flex: 1 }}
                  >
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#5c1fa5', borderRadius: 16, padding: 16 }}>
                      <View style={{ width: 40, height: 40, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                        <Brain size={20} color="#fff" />
                      </View>
                      <View>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: '#fff' }}>Criar IA</Text>
                        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>Upload PDF</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              )}

              {/* Descobrir Simulados */}
              <TouchableOpacity onPress={() => router.push('/(tabs)/disponiveis')} activeOpacity={0.92}>
                <LinearGradient
                  colors={['#261a70', '#3a1a8f']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 20 }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
                        Descobrir Simulados
                      </Text>
                      <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 19 }}>
                        Explore concursos públicos disponíveis na plataforma
                      </Text>
                    </View>
                    <View style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                      <Compass size={28} color="#fff" strokeWidth={2} />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 20, paddingBottom: 16 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' }}>Explorar agora</Text>
                    <ChevronRight size={13} color="rgba(255,255,255,0.7)" />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Plano de Estudos card */}
            <TouchableOpacity onPress={() => router.push('/plano-estudos' as any)} activeOpacity={0.92}>
              <LinearGradient
                colors={['#0c4a6e', '#0369a1', '#0891b2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 20 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
                      Plano de Estudos
                    </Text>
                    <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 19 }}>
                      {activePlans.length > 0
                        ? `${activePlans.length} ${activePlans.length === 1 ? 'plano ativo' : 'planos ativos'} — continue estudando`
                        : 'Gere um plano personalizado com IA'}
                    </Text>
                  </View>
                  <View style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                    <BookMarked size={28} color="#fff" strokeWidth={2} />
                  </View>
                </View>
                {activePlans.length > 0 && (
                  <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
                    <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, marginBottom: 6 }}>
                      <View
                        style={{
                          height: 4,
                          width: `${Math.round(activePlans.reduce((a, p) => a + p.progress_pct, 0) / activePlans.length)}%`,
                          backgroundColor: '#fff',
                          borderRadius: 3,
                        }}
                      />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' }}>Ver planos</Text>
                      <ChevronRight size={13} color="rgba(255,255,255,0.7)" />
                    </View>
                  </View>
                )}
                {activePlans.length === 0 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 20, paddingBottom: 16 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' }}>Criar agora</Text>
                    <ChevronRight size={13} color="rgba(255,255,255,0.7)" />
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Meus Simulados Recentes */}
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.mutedForeground, letterSpacing: 1, textTransform: 'uppercase' }}>
                  Meus simulados recentes
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/simulados')}
                  style={{ paddingVertical: 6, paddingLeft: 12 }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={{ fontSize: 13, color: '#6b38f2', fontWeight: '600' }}>Ver todos</Text>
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
                  onAction={() => isCreator ? router.push('/simulados/criar') : router.push('/(tabs)/disponiveis')}
                />
              ) : (
                <View style={{ gap: 10 }}>
                  {recentes.map((quiz: MyQuiz) => (
                    <RecentQuizCard
                      key={quiz.id}
                      quiz={quiz}
                      onMenuPress={() => { setMenuQuiz(quiz); setMenuOpen(true); }}
                    />
                  ))}
                </View>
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
