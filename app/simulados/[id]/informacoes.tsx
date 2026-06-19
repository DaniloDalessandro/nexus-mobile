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

export default function InformacoesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const { isCreator, user } = useAuth();
  const insets = useSafeAreaInsets();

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

  const KPI = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ElementType;
    label: string;
    value: string | number;
  }) => (
    <View className="flex-1 min-w-[45%] p-3 rounded-xl bg-card border border-border gap-1">
      <View className="flex-row items-center gap-2">
        <Icon size={16} color={colors.primary} />
        <Text className="text-xs text-muted-foreground">{label}</Text>
      </View>
      <Text className="text-base font-semibold text-foreground">{value}</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Header title="Informações" />
      <ScrollView
        contentContainerClassName="px-4 py-4 gap-4"
        contentContainerStyle={{ paddingBottom: 88 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <Card className="gap-2">
          <View className="flex-row items-start justify-between gap-2">
            <Text className="text-xl font-bold text-foreground flex-1">{quiz.title}</Text>
            {quiz.nature_name && <Badge variant="outline">{quiz.nature_name}</Badge>}
          </View>
          {quiz.description ? (
            <Text className="text-sm text-muted-foreground">{quiz.description}</Text>
          ) : null}
          <Text className="text-sm text-muted-foreground">
            {quiz.cargo}
            {quiz.orgao ? ` · ${quiz.orgao}` : ''}
          </Text>
          {quiz.creator_name && (
            <Text className="text-xs text-muted-foreground">
              Criado por {quiz.creator_name}
            </Text>
          )}
        </Card>

        <View className="flex-row flex-wrap gap-2">
          <KPI icon={FileText} label="Questões" value={quiz.question_count} />
          <KPI
            icon={Clock}
            label="Tempo"
            value={quiz.time_limit_minutes ? `${quiz.time_limit_minutes}min` : 'Sem limite'}
          />
          <KPI
            icon={Trophy}
            label="Tentativas"
            value={
              quiz.allowed_attempts === null
                ? '∞'
                : `${quiz.allowed_attempts}`
            }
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
            label="Fim"
            value={
              quiz.is_indeterminate ? 'Indeterminado' : quiz.end_date ? formatDate(quiz.end_date) : '—'
            }
          />
        </View>

        {quiz.disciplines.length > 0 && (
          <Card className="gap-2">
            <Text className="text-base font-semibold text-foreground">Disciplinas</Text>
            <Separator />
            {quiz.disciplines.map((d) => (
              <View
                key={d.discipline_id}
                className="flex-row items-center justify-between py-2 border-b border-border last:border-b-0"
              >
                <Text className="text-foreground flex-1">{d.discipline_name}</Text>
                <Text className="text-muted-foreground font-semibold">
                  {d.question_count}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {quiz.localities.length > 0 && (
          <Card className="gap-2">
            <View className="flex-row items-center gap-2">
              <MapPin size={18} color={colors.primary} />
              <Text className="text-base font-semibold text-foreground">Localidades</Text>
            </View>
            <Separator />
            {quiz.localities.map((l) => (
              <View
                key={l.id}
                className="flex-row items-center justify-between py-2 border-b border-border last:border-b-0"
              >
                <View>
                  <Text className="text-foreground">
                    {l.city_name} — {l.state_code}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {l.scope_type_display}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-muted-foreground">
                    Imediatas: {l.immediate_vacancies}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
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
          <View className="flex-row justify-between py-2">
            <Text className="text-muted-foreground">Pontuação</Text>
            <Text className="text-foreground font-medium">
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
      </ScrollView>

      {/* Sticky primary CTA — always in thumb zone */}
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
        }}
      >
        <Button onPress={() => router.push(`/simulados/${quiz.id}/participar`)} size="lg" accessibilityLabel="Participar do simulado">
          <View className="flex-row items-center gap-2">
            <Play size={18} color={colors.primaryForeground} />
            <Text className="text-primary-foreground font-semibold text-base">Participar</Text>
          </View>
        </Button>
      </View>
    </View>
  );
}
