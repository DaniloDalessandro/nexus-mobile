import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Share, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, Share2, Plus, BookOpen, Search, Trash2 } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { StudyPlanSummary } from '@/types/studyPlan';
import { formatDate } from '@/utils/date';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { Alert } from 'react-native';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;
const GRAD_BTN = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

function PlanCard({ plan, onDelete }: { plan: StudyPlanSummary; onDelete: () => void }) {
  const { colors } = useColorScheme();

  const pct = Math.round(plan.progress_pct);
  const progressColor = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#8b5cf6';
  // Mostra orgão como subtítulo apenas se existir (cargo já costuma estar no título)
  const subtitle = plan.orgao?.trim() || null;

  const handleShare = async () => {
    const lines = [`📚 ${plan.title}`];
    if (plan.cargo) lines.push(`💼 ${plan.cargo}`);
    lines.push(`📊 Progresso: ${pct}%`);
    await Share.share({ message: lines.join('\n'), title: plan.title });
  };

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      }}
    >
      {/* Barra de progresso no topo */}
      <View style={{ height: 5, backgroundColor: colors.border }}>
        <View style={{ height: 5, width: `${pct}%`, backgroundColor: progressColor }} />
      </View>

      <View style={{ padding: 16, gap: 14 }}>
        {/* Título + badge % */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, lineHeight: 22 }}
              numberOfLines={2}
            >
              {plan.title}
            </Text>
            {subtitle ? (
              <Text style={{ fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
            <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 2 }}>
              {formatDate(plan.generated_at, "d 'de' MMM yyyy")}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: progressColor + '22',
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 6,
              flexShrink: 0,
              alignItems: 'center',
              minWidth: 52,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: '800', color: progressColor }}>{pct}%</Text>
            <Text style={{ fontSize: 9, fontWeight: '600', color: progressColor, opacity: 0.8 }}>
              progresso
            </Text>
          </View>
        </View>

        {/* Botão primário — largura total */}
        <Pressable
          onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <LinearGradient
            colors={GRAD_BTN}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 46,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <BookOpen size={16} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>Ver Plano</Text>
          </LinearGradient>
        </Pressable>

        {/* Ações secundárias */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => ({
              flex: 1,
              height: 38,
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: colors.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Share2 size={14} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.mutedForeground }}>
              Compartilhar
            </Text>
          </Pressable>

          <Pressable
            onPress={onDelete}
            style={({ pressed }) => ({
              flex: 1,
              height: 38,
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: 'rgba(239,68,68,0.3)',
              backgroundColor: 'rgba(239,68,68,0.06)',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Trash2 size={14} color="#ef4444" strokeWidth={2} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#ef4444' }}>Excluir</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function PlanosScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: plans = [], isLoading, refetch, isFetching } = useQuery<StudyPlanSummary[]>({
    queryKey: ['study-plans'],
    queryFn: () => StudyPlanAPI.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => StudyPlanAPI.delete(id),
    onSuccess: () => {
      toastSuccess('Plano excluído');
      queryClient.invalidateQueries({ queryKey: ['study-plans'] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const handleDelete = (plan: StudyPlanSummary) => {
    Alert.alert(
      'Excluir plano',
      `Deseja excluir "${plan.title}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => deleteMutation.mutate(plan.id) },
      ],
    );
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return plans;
    const q = search.toLowerCase();
    return plans.filter(
      p => p.title.toLowerCase().includes(q) || p.cargo?.toLowerCase().includes(q) || p.orgao?.toLowerCase().includes(q),
    );
  }, [plans, search]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 20 }}
      >
        {/* Title row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
            Planos de Estudo
          </Text>
          <Button
            onPress={() => router.push('/plano-estudos/gerar')}
            size="sm"
            accessibilityLabel="Gerar novo plano"
            style={{ backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 11, height: 36, gap: 6, paddingHorizontal: 14 }}
          >
            <Plus size={15} color="#fff" strokeWidth={2.5} />
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Criar</Text>
          </Button>
        </View>
        <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 4, marginBottom: 4 }}>
          {plans.length} plano{plans.length !== 1 ? 's' : ''} gerado{plans.length !== 1 ? 's' : ''}
        </Text>

        {/* Search bar */}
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
            height: 44,
            marginTop: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 16,
            elevation: 4,
          }}
        >
          <Search size={17} color={colors.mutedForeground} strokeWidth={2} />
          <TextInput
            placeholder="Buscar por concurso ou cargo..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, color: colors.foreground, fontSize: 14, padding: 0, margin: 0 }}
          />
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : plans.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: colors.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Brain size={40} color={colors.mutedForeground} strokeWidth={1.5} />
          </View>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>Nenhum plano ainda</Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>
              Envie um edital em PDF e a IA gera seu plano de estudos personalizado.
            </Text>
          </View>
          <Button
            onPress={() => router.push('/plano-estudos/gerar')}
            size="lg"
            accessibilityLabel="Gerar plano com IA"
          >
            <Brain size={18} color="white" strokeWidth={2} style={{ marginRight: 8 }} />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Gerar Plano com IA</Text>
          </Button>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 12 }}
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
          {filtered.length === 0 ? (
            <View style={{ alignItems: 'center', paddingTop: 40, gap: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>Nenhum resultado</Text>
              <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Tente buscar por outro termo.</Text>
            </View>
          ) : (
            filtered.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onDelete={() => handleDelete(plan)} />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}
