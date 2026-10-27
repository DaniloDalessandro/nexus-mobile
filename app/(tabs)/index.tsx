import { useState } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Users,
  Trophy,
  Brain,
  ChevronRight,
  Bell,
  BookMarked,
  ShieldAlert,
  Zap,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useNotifications } from '@/hooks/useNotifications';
import { SimuladosAPI } from '@/api/simulados';
import { StudyPlanAPI } from '@/api/studyPlan';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizActionsSheet } from '@/components/quiz/QuizActionsSheet';

// Prototype gradients
const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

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
        shadowColor: 'hsl(280, 60%, 40%)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18,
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
      <Text
        style={{
          fontSize: 11,
          color: colors.mutedForeground,
          fontWeight: '500',
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { profile, isCreator } = useAuth();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { unreadCount } = useNotifications();
  const [menuQuiz, setMenuQuiz] = useState<MyQuiz | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['stats'],
    queryFn: () => SimuladosAPI.stats(),
  });

  const {
    data: meusSimulados,
    isLoading: meusLoading,
    refetch: refetchMeus,
  } = useQuery({
    queryKey: ['meus-simulados'],
    queryFn: () => SimuladosAPI.meus(),
  });

  const { data: planos } = useQuery({
    queryKey: ['planos-estudos'],
    queryFn: () => StudyPlanAPI.list(),
    staleTime: 60_000,
  });

  const activePlans = (planos ?? []).filter((p) => p.progress_pct < 100);
  const recentes = (meusSimulados ?? []).slice(0, 4);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={statsLoading || meusLoading}
          onRefresh={() => {
            refetchStats();
            refetchMeus();
          }}
          colors={['#6b38f2']}
          tintColor="#6b38f2"
        />
      }
    >
      {/* Header — gradient-brand-deep with radial glow */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 60,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Radial pink glow overlay */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '70%',
            height: '100%',
            opacity: 0.45,
            backgroundColor: 'hsl(320, 90%, 62%)',
            borderRadius: 999,
            transform: [{ scaleX: 2.5 }, { scaleY: 1.5 }],
            marginRight: -60,
            marginTop: -30,
          }}
          pointerEvents="none"
        />
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>
              Olá, {profile?.first_name || 'Estudante'} 👋
            </Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}>
              Bem-vindo de volta!
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {/* Sino de notificações */}
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/notificacoes')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Notificações"
            >
              <View style={{ position: 'relative' }}>
                <View
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    borderRadius: 20,
                    padding: 9,
                  }}
                >
                  <Bell size={20} color="#fff" strokeWidth={2} />
                </View>
                {unreadCount > 0 && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: '#f43f5e',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 3,
                      borderWidth: 1.5,
                      borderColor: 'rgba(0,0,0,0.2)',
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            {/* Avatar → Perfil */}
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/perfil')}
              activeOpacity={0.8}
              accessibilityRole="link"
              accessibilityLabel="Perfil"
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
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Overlapping content */}
      <View style={{ paddingHorizontal: 20, marginTop: -40, gap: 20 }}>
        {/* KPI Grid */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KPICard
            title="Simulados"
            value={stats?.total_quizzes}
            icon={BookOpen}
            loading={statsLoading}
            accent="#6b38f2"
          />
          <KPICard
            title="Participantes"
            value={stats?.active_participants}
            icon={Users}
            loading={statsLoading}
            accent="#c825d0"
          />
          <KPICard
            title="Ativos"
            value={stats?.active_quizzes}
            icon={Trophy}
            loading={statsLoading}
            accent="#d97706"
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
                style={{ flex: 1 }}
              >
                <LinearGradient
                  colors={GRAD_BRAND}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    borderRadius: 16,
                    padding: 16,
                    shadowColor: 'hsl(290, 100%, 55%)',
                    shadowOffset: { width: 0, height: 12 },
                    shadowOpacity: 0.4,
                    shadowRadius: 24,
                    elevation: 6,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{ color: 'white', fontSize: 22, fontWeight: '300', lineHeight: 24 }}
                    >
                      +
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: 'white' }}>Criar</Text>
                    <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>Manual</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              {/* Criar com IA */}
              <TouchableOpacity
                onPress={() => router.push('/criar-ia' as any)}
                activeOpacity={0.88}
                accessibilityRole="button"
                accessibilityLabel="Criar Simulado com IA"
                style={{ flex: 1 }}
              >
                <View
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    backgroundColor: 'hsl(272, 62%, 44%)',
                    borderRadius: 16,
                    padding: 16,
                    shadowColor: 'hsl(272, 62%, 44%)',
                    shadowOffset: { width: 0, height: 12 },
                    shadowOpacity: 0.4,
                    shadowRadius: 24,
                    elevation: 6,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Brain size={20} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: 'white' }}>
                      Criar IA
                    </Text>
                    <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)' }}>
                      Upload PDF
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Quiz ao Vivo card */}
          <TouchableOpacity
            onPress={() => router.push('/quiz-ao-vivo' as any)}
            activeOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel="Quiz ao Vivo"
          >
            <LinearGradient
              colors={['hsl(258, 90%, 45%)', 'hsl(320, 80%, 48%)']}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={{ borderRadius: 20 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}
                  >
                    Quiz ao Vivo
                  </Text>
                  <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 19 }}>
                    Competições em tempo real com amigos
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
                  <Zap size={28} color="white" strokeWidth={2} />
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
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', fontWeight: '600' }}>
                  Criar sala ou entrar por PIN
                </Text>
                <ChevronRight size={14} color="rgba(255,255,255,0.72)" strokeWidth={2.5} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Plano de estudos card */}
          <TouchableOpacity
            onPress={() =>
              router.push(activePlans.length > 0 ? '/plano-estudos' : '/plano-estudos/gerar')
            }
            activeOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel="Plano de Estudos"
          >
            <LinearGradient
              colors={['hsl(221, 83%, 38%)', 'hsl(197, 90%, 40%)']}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0.5 }}
              style={{ borderRadius: 20 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}
                  >
                    Plano de Estudos
                  </Text>
                  <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 19 }}>
                    {activePlans.length > 0
                      ? `${activePlans.length} ${activePlans.length === 1 ? 'plano' : 'planos'}`
                      : 'Analise um edital e crie um plano personalizado com IA'}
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
                  <BookMarked size={28} color="white" strokeWidth={2} />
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
                  {activePlans.length > 0 ? 'Ver planos' : 'Gerar plano'}
                </Text>
                <ChevronRight size={13} color="rgba(255,255,255,0.7)" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Aviso Importante */}
        <View
          style={{
            backgroundColor: 'rgba(245,158,11,0.10)',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: 'rgba(245,158,11,0.30)',
            padding: 14,
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: 'rgba(245,158,11,0.18)',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <ShieldAlert size={18} color="#b45309" strokeWidth={2} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#92400e' }}>
              Aviso Importante
            </Text>
            <Text style={{ fontSize: 12, color: '#b45309', lineHeight: 18 }}>
              O NexusAI nunca solicitará sua senha por mensagem, ligação ou e-mail. Desconfie de
              qualquer comunicado suspeito.
            </Text>
          </View>
        </View>

        {/* Recentes */}
        <View style={{ gap: 10 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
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
            <View style={{ gap: 12 }}>
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-2xl" />
              ))}
            </View>
          ) : recentes.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={32} color={colors.mutedForeground} />}
              title="Nenhum simulado ainda"
              description="Crie seu primeiro simulado ou explore os convites."
              actionLabel={isCreator ? 'Criar simulado' : 'Ver convites'}
              onAction={() =>
                isCreator ? router.push('/simulados/criar') : router.push('/(tabs)/disponiveis')
              }
            />
          ) : (
            <View style={{ gap: 12 }}>
              {recentes.map((quiz: MyQuiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onPress={() => router.push(`/simulados/${quiz.id}/informacoes`)}
                  onMenuPress={() => {
                    setMenuQuiz(quiz);
                    setMenuOpen(true);
                  }}
                />
              ))}
            </View>
          )}
        </View>
      </View>

      <QuizActionsSheet
        quiz={menuQuiz}
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onMutate={() => queryClient.invalidateQueries({ queryKey: ['meus-simulados'] })}
      />
    </ScrollView>
  );
}
