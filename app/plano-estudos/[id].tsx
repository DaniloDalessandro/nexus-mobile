import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  Check,
  Clock,
  BookOpen,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  Circle,
  CheckCircle2,
  Trash2,
  Brain,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StudyPlanAPI } from '@/api/studyPlan';
import { StudyPlanDiscipline, StudyPlanTopic } from '@/types/studyPlan';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';

const GRAD_DEEP = ['#1e1060', '#3b1482', '#7a1abf', '#c22878'] as const;

function TopicRow({
  topic,
  onToggle,
  toggling,
}: {
  topic: StudyPlanTopic;
  onToggle: () => void;
  toggling: boolean;
}) {
  const { colors } = useColorScheme();
  return (
    <Pressable
      onPress={onToggle}
      disabled={toggling}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: topic.is_done ? 'rgba(34,197,94,0.07)' : 'transparent',
        opacity: pressed || toggling ? 0.75 : 1,
      })}
    >
      {topic.is_done ? (
        <CheckCircle2 size={20} color="#22c55e" strokeWidth={2} />
      ) : (
        <Circle size={20} color={colors.mutedForeground} strokeWidth={1.8} />
      )}
      <Text
        style={{
          flex: 1,
          fontSize: 14,
          color: topic.is_done ? colors.mutedForeground : colors.foreground,
          textDecorationLine: topic.is_done ? 'line-through' : 'none',
          lineHeight: 20,
        }}
      >
        {topic.name}
      </Text>
    </Pressable>
  );
}

function DisciplineCard({
  discipline,
  planId,
  onToggleTopic,
  togglingId,
}: {
  discipline: StudyPlanDiscipline;
  planId: string;
  onToggleTopic: (disciplineId: string, topicId: string) => void;
  togglingId: string | null;
}) {
  const { colors } = useColorScheme();
  const [expanded, setExpanded] = useState(false);
  const pct = Math.round(discipline.progress_pct);
  const progressColor = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#6b38f2';

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={({ pressed }) => ({
          padding: 14,
          gap: 8,
          opacity: pressed ? 0.9 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
              {discipline.name}
            </Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {discipline.topics.filter((t) => t.is_done).length}/{discipline.topics.length} tópicos concluídos
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                backgroundColor: progressColor + '20',
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: progressColor }}>{pct}%</Text>
            </View>
            {expanded ? (
              <ChevronDown size={18} color={colors.mutedForeground} />
            ) : (
              <ChevronRight size={18} color={colors.mutedForeground} />
            )}
          </View>
        </View>

        {/* Progress bar */}
        <View style={{ height: 4, backgroundColor: colors.border, borderRadius: 3 }}>
          <View
            style={{
              height: 4,
              width: `${pct}%`,
              backgroundColor: progressColor,
              borderRadius: 3,
            }}
          />
        </View>

        {/* Meta */}
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Clock size={11} color={colors.mutedForeground} />
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
              {discipline.total_hours}h total
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <TrendingUp size={11} color={colors.mutedForeground} />
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
              Prioridade {discipline.priority}
            </Text>
          </View>
        </View>
      </Pressable>

      {/* Topics */}
      {expanded && (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingVertical: 6,
          }}
        >
          {discipline.recommendation ? (
            <View
              style={{
                marginHorizontal: 14,
                marginBottom: 8,
                padding: 10,
                backgroundColor: 'rgba(107,56,242,0.08)',
                borderRadius: 10,
                borderLeftWidth: 3,
                borderLeftColor: '#6b38f2',
              }}
            >
              <Text style={{ fontSize: 12, color: '#6b38f2', lineHeight: 17 }}>
                {discipline.recommendation}
              </Text>
            </View>
          ) : null}
          {discipline.topics.map((topic) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              toggling={togglingId === topic.id}
              onToggle={() => onToggleTopic(discipline.id, topic.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export default function PlanoEstudosDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [togglingTopicId, setTogglingTopicId] = useState<string | null>(null);

  const { data: plan, isLoading, isRefetching, error, refetch } = useQuery({
    queryKey: ['plano-estudos', id],
    queryFn: () => StudyPlanAPI.detail(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => StudyPlanAPI.delete(id!),
    onSuccess: () => {
      toastSuccess('Plano excluído');
      queryClient.invalidateQueries({ queryKey: ['planos-estudos'] });
      router.back();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ topicId }: { topicId: string }) =>
      StudyPlanAPI.toggleTopic(id!, topicId),
    onMutate: ({ topicId }) => setTogglingTopicId(topicId),
    onSuccess: (result) => {
      queryClient.setQueryData(['plano-estudos', id], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          disciplines: old.disciplines.map((d: StudyPlanDiscipline) => ({
            ...d,
            topics: d.topics.map((t: StudyPlanTopic) =>
              t.id === result.id ? { ...t, is_done: result.is_done } : t,
            ),
          })),
        };
      });
      queryClient.invalidateQueries({ queryKey: ['planos-estudos'] });
    },
    onError: (err: any) => toastError('Erro', err.message),
    onSettled: () => setTogglingTopicId(null),
  });

  const handleDelete = () => {
    Alert.alert(
      'Excluir plano',
      'Deseja excluir este plano de estudos? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(),
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.3, y: 1 }}
          end={{ x: 0.7, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 80 }}
        >
          <Pressable onPress={() => router.back()} style={{ marginBottom: 16 }}>
            <ChevronLeft size={28} color="#fff" />
          </Pressable>
        </LinearGradient>
        <View style={{ padding: 20, gap: 12 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ height: 120, borderRadius: 16, backgroundColor: colors.muted }} />
          ))}
        </View>
      </View>
    );
  }

  if (error || !plan) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>Erro ao carregar plano</Text>
        <Pressable onPress={() => router.back()} style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, backgroundColor: '#6b38f2' }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Voltar</Text>
        </Pressable>
      </View>
    );
  }

  const pct = Math.round(plan.progress_pct);
  const progressColor = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#a78bfa';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#6b38f2" colors={['#6b38f2']} />
        }
      >
        {/* Header hero */}
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.3, y: 1 }}
          end={{ x: 0.7, y: 0 }}
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 28,
          }}
        >
          {/* Nav */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.15)',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <ChevronLeft size={22} color="#fff" />
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(239,68,68,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Trash2 size={18} color="#fca5a5" />
            </Pressable>
          </View>

          {/* Title */}
          <View style={{ gap: 4, marginBottom: 18 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', lineHeight: 26 }}>
              {plan.title}
            </Text>
            {plan.cargo ? (
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)' }}>
                {plan.cargo}{plan.orgao ? ` · ${plan.orgao}` : ''}
              </Text>
            ) : null}
          </View>

          {/* Progress ring summary */}
          <View
            style={{
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: 16,
              padding: 16,
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.85)' }}>
                Progresso geral
              </Text>
              <Text style={{ fontSize: 20, fontWeight: '900', color: '#fff' }}>{pct}%</Text>
            </View>
            <View style={{ height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 5 }}>
              <View
                style={{
                  height: 8,
                  width: `${pct}%`,
                  backgroundColor: '#fff',
                  borderRadius: 5,
                }}
              />
            </View>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
              {plan.done_count} de {plan.topic_count} tópicos concluídos
            </Text>
          </View>

          {/* KPI row */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            {[
              { icon: Clock, label: `${plan.total_hours}h`, sub: 'total' },
              { icon: TrendingUp, label: `${plan.daily_hours}h`, sub: '/dia' },
              { icon: BookOpen, label: `${plan.disciplines.length}`, sub: 'disciplinas' },
              { icon: Target, label: `${plan.topic_count}`, sub: 'tópicos' },
            ].map(({ icon: Icon, label, sub }) => (
              <View
                key={sub}
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: 10,
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Icon size={14} color="rgba(255,255,255,0.8)" />
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#fff' }}>{label}</Text>
                <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>{sub}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Strategy */}
        {plan.strategy ? (
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 16,
              padding: 14,
              backgroundColor: 'rgba(107,56,242,0.08)',
              borderRadius: 14,
              borderLeftWidth: 3,
              borderLeftColor: '#6b38f2',
              flexDirection: 'row',
              gap: 10,
            }}
          >
            <Brain size={18} color="#6b38f2" style={{ marginTop: 1 }} />
            <Text style={{ flex: 1, fontSize: 13, color: colors.foreground, lineHeight: 20 }}>
              {plan.strategy}
            </Text>
          </View>
        ) : null}

        {/* Disciplines */}
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 10 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: colors.mutedForeground,
              letterSpacing: 1,
              textTransform: 'uppercase',
              marginBottom: 4,
            }}
          >
            Disciplinas
          </Text>
          {plan.disciplines.map((discipline) => (
            <DisciplineCard
              key={discipline.id}
              discipline={discipline}
              planId={id!}
              onToggleTopic={(_discId, topicId) => toggleMutation.mutate({ topicId })}
              togglingId={togglingTopicId}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
