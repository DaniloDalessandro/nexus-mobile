import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  RefreshControl,
  Alert,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Clock,
  Target,
  TrendingUp,
  Plus,
  Brain,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StudyPlanAPI } from '@/api/studyPlan';
import { StudyPlanSummary } from '@/types/studyPlan';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { GeneratePlanSheet } from '@/components/studyPlan/GeneratePlanSheet';

const GRAD_DEEP = ['#1e1060', '#3b1482', '#7a1abf', '#c22878'] as const;

function PlanCard({
  plan,
  onDelete,
}: {
  plan: StudyPlanSummary;
  onDelete: () => void;
}) {
  const { colors } = useColorScheme();
  const pct = Math.round(plan.progress_pct);
  const progressColor = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#6b38f2';

  return (
    <Pressable
      onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
      style={({ pressed }) => ({
        backgroundColor: colors.card,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        opacity: pressed ? 0.92 : 1,
        shadowColor: '#7a1abf',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 3,
      })}
    >
      {/* Progress bar top */}
      <View style={{ height: 4, backgroundColor: colors.border }}>
        <View
          style={{
            height: 4,
            width: `${pct}%`,
            backgroundColor: progressColor,
          }}
        />
      </View>

      <View style={{ padding: 16, gap: 10 }}>
        {/* Header row */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text
              style={{ fontSize: 15, fontWeight: '800', color: colors.foreground, lineHeight: 20 }}
              numberOfLines={2}
            >
              {plan.title}
            </Text>
            {plan.cargo ? (
              <Text style={{ fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>
                {plan.cargo}{plan.orgao ? ` · ${plan.orgao}` : ''}
              </Text>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                backgroundColor: progressColor + '20',
                borderRadius: 10,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '800', color: progressColor }}>
                {pct}%
              </Text>
            </View>
            <Pressable
              onPress={onDelete}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Trash2 size={16} color={colors.destructive} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* Stats row */}
        <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <BookOpen size={13} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {plan.discipline_count} disciplinas
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Target size={13} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {plan.done_count}/{plan.topic_count} tópicos
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Clock size={13} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {plan.total_hours}h total
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: 10,
          }}
        >
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
            {plan.daily_hours}h/dia · {plan.weekly_hours}h/semana
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#6b38f2' }}>Ver plano</Text>
            <ChevronRight size={14} color="#6b38f2" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function PlanoEstudosListScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [generateOpen, setGenerateOpen] = useState(false);

  const { data, isLoading, isFetching, refetch, isError, error } = useQuery({
    queryKey: ['planos-estudos'],
    queryFn: () => StudyPlanAPI.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => StudyPlanAPI.delete(id),
    onSuccess: () => {
      toastSuccess('Plano excluído');
      queryClient.invalidateQueries({ queryKey: ['planos-estudos'] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const handleDelete = (plan: StudyPlanSummary) => {
    Alert.alert(
      'Excluir plano',
      `Deseja excluir "${plan.title}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(plan.id),
        },
      ],
    );
  };

  const plans = data ?? [];
  const totalProgress = plans.length
    ? Math.round(plans.reduce((acc, p) => acc + p.progress_pct, 0) / plans.length)
    : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.3, y: 1 }}
        end={{ x: 0.7, y: 0 }}
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 24,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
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
              flexShrink: 0,
            })}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <ChevronLeft size={22} color="#fff" />
          </Pressable>
          <View style={{ flex: 1, marginLeft: 12, gap: 2 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
              Plano de Estudos
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              {plans.length} {plans.length === 1 ? 'plano ativo' : 'planos ativos'}
            </Text>
          </View>
          <Pressable
            onPress={() => setGenerateOpen(true)}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: 'rgba(255,255,255,0.18)',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Plus size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Overall progress */}
        {plans.length > 0 && (
          <View
            style={{
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: 14,
              padding: 14,
              gap: 8,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <TrendingUp size={16} color="rgba(255,255,255,0.85)" />
                <Text style={{ fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.85)' }}>
                  Progresso médio
                </Text>
              </View>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>{totalProgress}%</Text>
            </View>
            <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 4 }}>
              <View
                style={{
                  height: 6,
                  width: `${totalProgress}%`,
                  backgroundColor: '#fff',
                  borderRadius: 4,
                }}
              />
            </View>
          </View>
        )}
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 32,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            colors={['#6b38f2']}
            tintColor="#6b38f2"
          />
        }
      >
        {isLoading ? (
          // Skeleton
          [1, 2].map((i) => (
            <View
              key={i}
              style={{
                height: 160,
                borderRadius: 18,
                backgroundColor: colors.muted,
              }}
            />
          ))
        ) : isError ? (
          <View
            style={{
              alignItems: 'center',
              paddingTop: 40,
              gap: 12,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
              Erro ao carregar planos
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center' }}>
              {(error as any)?.message}
            </Text>
            <Pressable
              onPress={() => refetch()}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: '#6b38f2',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : plans.length === 0 ? (
          <View
            style={{
              alignItems: 'center',
              paddingTop: 48,
              gap: 16,
            }}
          >
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: 26,
                backgroundColor: 'rgba(107,56,242,0.1)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Brain size={44} color="#6b38f2" strokeWidth={1.6} />
            </View>
            <View style={{ alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground }}>
                Nenhum plano de estudos
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.mutedForeground,
                  lineHeight: 20,
                  textAlign: 'center',
                  maxWidth: 280,
                }}
              >
                Gere um plano personalizado com IA a partir de um edital PDF ou de um simulado.
              </Text>
            </View>
            <Pressable
              onPress={() => setGenerateOpen(true)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#6b38f2',
                paddingHorizontal: 24,
                paddingVertical: 14,
                borderRadius: 14,
                opacity: pressed ? 0.88 : 1,
              })}
            >
              <Plus size={18} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
                Gerar plano com IA
              </Text>
            </Pressable>
          </View>
        ) : (
          plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onDelete={() => handleDelete(plan)}
            />
          ))
        )}
      </ScrollView>

      <GeneratePlanSheet visible={generateOpen} onClose={() => setGenerateOpen(false)} />
    </View>
  );
}
