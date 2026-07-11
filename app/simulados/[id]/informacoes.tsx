import { useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  Trophy,
  Users,
  Calendar,
  FileText,
  MapPin,
  Settings as SettingsIcon,
  Play,
  ListChecks,
  BookOpen,
  BarChart2,
  Brain,
  BookMarked,
} from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import { QuizDetailSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/utils/date';
import { formatPercent } from '@/utils/format';
import { GeneratePlanSheet } from '@/components/studyPlan/GeneratePlanSheet';

export default function InformacoesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const { isCreator, user } = useAuth();
  const insets = useSafeAreaInsets();
  const [planSheetOpen, setPlanSheetOpen] = useState(false);

  const { data: quiz, isLoading, isRefetching, error, refetch } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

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
          onAction={() => router.back()}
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
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const isOwner = quiz.creator_id === user?.id || quiz.origin === 'mine';
  const accentColor = quiz.nature_color ?? colors.primary;
  const pct = quiz.my_last_participation?.percentage ?? null;

  const KPI = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ElementType;
    label: string;
    value: string | number;
  }) => (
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

  return (
    <View className="flex-1 bg-background">
      <Header title="Informações" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero section */}
        <View
          style={{
            backgroundColor: accentColor,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 28,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <View style={{ flex: 1, gap: 6 }}>
              {quiz.nature_name && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.7)' }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.85)', letterSpacing: 0.5 }}>
                    {quiz.nature_name.toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={{ fontSize: 20, fontWeight: '800', color: 'white', lineHeight: 26 }}>
                {quiz.title}
              </Text>
              {(quiz.cargo || quiz.orgao) && (
                <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.78)' }} numberOfLines={1}>
                  {quiz.cargo}{quiz.orgao ? ` · ${quiz.orgao}` : ''}
                </Text>
              )}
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
                <Text style={{ fontSize: 13, fontWeight: '700', color: 'white' }}>{quiz.banca_sigla}</Text>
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

          {quiz.description ? (
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.82)', lineHeight: 19 }}>
              {quiz.description}
            </Text>
          ) : null}

          {quiz.creator_name && (
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
              Criado por {quiz.creator_name}
            </Text>
          )}
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 14 }}>
          {/* KPI grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <KPI icon={FileText} label="Questões" value={quiz.question_count} />
            <KPI
              icon={Clock}
              label="Tempo"
              value={quiz.time_limit_minutes ? `${quiz.time_limit_minutes}min` : 'Sem limite'}
            />
            <KPI
              icon={Trophy}
              label="Tentativas"
              value={quiz.allowed_attempts === null ? 'Ilimitadas' : `${quiz.allowed_attempts}`}
            />
            <KPI
              icon={Users}
              label="Visibilidade"
              value={quiz.visibility === 'public' ? 'Público' : 'Privado'}
            />
            <KPI
              icon={Calendar}
              label="Início"
              value={quiz.start_date ? formatDate(quiz.start_date) : '—'}
            />
            <KPI
              icon={Calendar}
              label="Encerramento"
              value={quiz.is_indeterminate ? 'Indeterminado' : quiz.end_date ? formatDate(quiz.end_date) : '—'}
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

          <Card className="gap-2">
            <View className="flex-row items-center gap-2">
              <SettingsIcon size={18} color={colors.primary} />
              <Text className="text-base font-semibold text-foreground">Configurações</Text>
            </View>
            <Separator />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
              <Text style={{ color: colors.mutedForeground }}>Pontuação</Text>
              <Text style={{ color: colors.foreground, fontWeight: '600' }}>
                {quiz.scoring_mode === 'negative' ? 'Com penalidade' : 'Padrão'}
              </Text>
            </View>
          </Card>

          <View className="gap-2">
            <Button
              variant="outline"
              onPress={() => router.push(`/simulados/${quiz.id}/ranking`)}
              accessibilityLabel="Ver ranking do simulado"
            >
              <View className="flex-row items-center gap-2">
                <Trophy size={18} color={colors.primary} />
                <Text className="text-primary font-semibold">Ver Ranking</Text>
              </View>
            </Button>

            {quiz.my_last_participation && (
              <Button
                variant="outline"
                onPress={() =>
                  router.push(
                    `/simulados/${quiz.id}/gabarito/${quiz.my_last_participation!.id}` as any,
                  )
                }
                accessibilityLabel="Ver gabarito"
              >
                <View className="flex-row items-center gap-2">
                  <ListChecks size={18} color={colors.primary} />
                  <Text className="text-primary font-semibold">Ver Gabarito</Text>
                </View>
              </Button>
            )}

            {quiz.my_last_participation && (
              <Button
                onPress={() => router.push(`/simulados/${quiz.id}/feedback` as any)}
                accessibilityLabel="Análise de Desempenho com IA"
                style={{ backgroundColor: '#7c3aed' }}
              >
                <View className="flex-row items-center gap-2">
                  <Brain size={18} color="white" />
                  <Text style={{ color: 'white', fontWeight: '700' }}>Análise de Desempenho com IA</Text>
                </View>
              </Button>
            )}

            <Button
              variant="outline"
              onPress={() => setPlanSheetOpen(true)}
              accessibilityLabel="Plano de Estudos"
            >
              <View className="flex-row items-center gap-2">
                <BookMarked size={18} color="#0891b2" />
                <Text style={{ color: '#0891b2', fontWeight: '700' }}>Plano de Estudos</Text>
              </View>
            </Button>

            {isOwner && isCreator && (
              <Button
                variant="secondary"
                onPress={() => router.push(`/simulados/${quiz.id}/editar`)}
                accessibilityLabel="Editar simulado"
              >
                <Text className="text-foreground font-semibold">Editar simulado</Text>
              </Button>
            )}
          </View>
        </View>
      </ScrollView>

      <GeneratePlanSheet
        visible={planSheetOpen}
        onClose={() => setPlanSheetOpen(false)}
        quizId={quiz.id}
        quizTitle={quiz.title}
        quizCargo={quiz.cargo}
        quizOrgao={quiz.orgao}
        quizDisciplineNames={quiz.disciplines?.map((d) => d.discipline_name)}
        quizBancaName={quiz.banca_name ?? undefined}
        quizBancaSigla={quiz.banca_sigla ?? undefined}
        quizNatureName={quiz.nature_name ?? undefined}
      />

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
        <Button
          onPress={() => router.push(`/simulados/${quiz.id}/participar`)}
          size="lg"
          accessibilityLabel="Participar do simulado"
        >
          <View className="flex-row items-center gap-2">
            <Play size={18} color={colors.primaryForeground} />
            <Text className="text-primary-foreground font-bold text-base">
              {pct !== null ? 'Tentar novamente' : 'Participar'}
            </Text>
          </View>
        </Button>
      </View>
    </View>
  );
}
