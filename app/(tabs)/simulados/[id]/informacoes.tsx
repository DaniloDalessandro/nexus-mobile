import { useMemo } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { goBackSafe } from '@/components/layout/BackButton';
import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  Trophy,
  Users,
  Calendar,
  FileText,
  MapPin,
  Play,
  BookOpen,
  BarChart2,
} from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { AppButton } from '@/components/ui/AppButton';
import { Separator } from '@/components/ui/Separator';
import { QuizDetailSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate } from '@/utils/date';
import { formatPercent } from '@/utils/format';
import type { MyQuiz } from '@/types/quiz';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

type Colors = ReturnType<typeof useColorScheme>['colors'];

function KPI({
  icon: Icon,
  label,
  value,
  colors,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  colors: Colors;
}) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: '44%',
        padding: 12,
        borderRadius: 14,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon size={14} color={colors.primary} />
        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>{value}</Text>
    </View>
  );
}

/** Verifica se o simulado está dentro do período de participação. */
function getIsActive(quiz: MyQuiz): boolean {
  if (!quiz.is_active || quiz.status !== 'published') return false;
  const startTs = quiz.start_date ? new Date(quiz.start_date).getTime() : null;
  const endTs = quiz.end_date ? new Date(quiz.end_date).getTime() : null;
  const nowTs = new Date().getTime();
  if (startTs && nowTs < startTs) return false;
  if (endTs && !quiz.is_indeterminate && nowTs > endTs) return false;
  return true;
}

export default function InformacoesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const {
    data: quiz,
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  // Hooks must be called before any early returns
  const isActive = useMemo(() => (quiz ? getIsActive(quiz) : false), [quiz]);
  const pct = quiz?.my_last_participation?.percentage ?? null;

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Informações" />
        <QuizDetailSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Informações" />
        <EmptyState
          title="Erro"
          description={(error as Error).message}
          actionLabel="Voltar"
          onAction={() => goBackSafe('/(tabs)/simulados')}
        />
      </View>
    );
  }

  if (!quiz) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Informações" />
        <EmptyState
          icon={<BookOpen size={48} color={colors.mutedForeground} />}
          title="Simulado não encontrado"
          actionLabel="Voltar"
          onAction={() => goBackSafe('/(tabs)/simulados')}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title="Informações" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Hero section */}
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 28,
            gap: 10,
            overflow: 'hidden',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ flex: 1, gap: 6 }}>
              {quiz.nature_name && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: 'rgba(255,255,255,0.7)',
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: 'rgba(255,255,255,0.85)',
                      letterSpacing: 0.5,
                    }}
                  >
                    {quiz.nature_name.toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={{ fontSize: 20, fontWeight: '800', color: 'white', lineHeight: 26 }}>
                {quiz.title}
              </Text>
            </View>
            {quiz.banca_sigla && (
              <View
                style={{
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.25)',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: 'white' }}>
                  {quiz.banca_sigla}
                </Text>
              </View>
            )}
          </View>

          {/* My last score pill */}
          {pct !== null && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'rgba(255,255,255,0.18)',
                alignSelf: 'flex-start',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <BarChart2 size={14} color="white" />
              <Text style={{ fontSize: 13, fontWeight: '700', color: 'white' }}>
                Última tentativa: {formatPercent(pct)}
              </Text>
            </View>
          )}

          {quiz.creator_name && (
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
              Criado por {quiz.creator_name}
            </Text>
          )}
        </LinearGradient>

        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 14 }}>
          {/* KPI grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <KPI icon={FileText} label="Questões" value={quiz.question_count} colors={colors} />
            <KPI
              icon={Clock}
              label="Tempo"
              value={quiz.time_limit_minutes ? `${quiz.time_limit_minutes}min` : 'Sem limite'}
              colors={colors}
            />
            <KPI
              icon={Trophy}
              label="Tentativas"
              value={quiz.allowed_attempts === null ? 'Ilimitadas' : `${quiz.allowed_attempts}`}
              colors={colors}
            />
            <KPI
              icon={Users}
              label="Visibilidade"
              value={quiz.visibility === 'public' ? 'Público' : 'Privado'}
              colors={colors}
            />
            <KPI
              icon={Calendar}
              label="Início"
              value={quiz.start_date ? formatDate(quiz.start_date) : '—'}
              colors={colors}
            />
            <KPI
              icon={Calendar}
              label="Encerramento"
              value={
                quiz.is_indeterminate
                  ? 'Indeterminado'
                  : quiz.end_date
                    ? formatDate(quiz.end_date)
                    : '—'
              }
              colors={colors}
            />
          </View>

          {(quiz.disciplines ?? []).length > 0 && (
            <Card className="gap-2">
              <Text className="text-base font-semibold text-foreground">Disciplinas</Text>
              <Separator />
              {(quiz.disciplines ?? []).map((d, i, arr) => (
                <View
                  key={d.discipline_id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 8,
                    borderBottomWidth: i === arr.length - 1 ? 0 : 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <Text style={{ color: colors.foreground, flex: 1 }}>{d.discipline_name}</Text>
                  <View
                    style={{
                      backgroundColor: `${colors.primary}15`,
                      borderRadius: 8,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primary }}>
                      {d.question_count}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          )}

          {(quiz.localities ?? []).length > 0 && (
            <Card className="gap-2">
              <View className="flex-row items-center gap-2">
                <MapPin size={18} color={colors.primary} />
                <Text className="text-base font-semibold text-foreground">Localidades</Text>
              </View>
              <Separator />
              {(quiz.localities ?? []).map((l, i, arr) => (
                <View
                  key={l.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 8,
                    borderBottomWidth: i === arr.length - 1 ? 0 : 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <View>
                    <Text style={{ color: colors.foreground, fontWeight: '500' }}>
                      {l.city_name} — {l.state_code}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      {l.scope_type_display}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      Imediatas: {l.immediate_vacancies}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      Reserva: {l.reserve_vacancies}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Sticky primary CTA */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: insets.bottom + 12,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <AppButton
          onPress={isActive ? () => router.push(`/simulados/${quiz.id}/participar`) : undefined}
          disabled={!isActive}
          size="lg"
          accessibilityLabel={isActive ? 'Participar do simulado' : 'Quiz encerrado'}
        >
          <View className="flex-row items-center gap-2">
            <Play size={18} color={colors.primaryForeground} />
            <Text className="text-primary-foreground font-bold text-base">
              {!isActive ? 'Encerrado' : pct !== null ? 'Tentar novamente' : 'Participar'}
            </Text>
          </View>
        </AppButton>
      </View>
    </View>
  );
}
