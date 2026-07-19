import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Share, TextInput, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText, Share2, Plus, Search, Trash2, Download } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { StudyPlanSummary } from '@/types/studyPlan';
import { formatDate } from '@/utils/date';
import { toastSuccess, toastError } from '@/components/ui/Toast';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;
const GRAD_BTN = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

function PlanCard({ plan, onDelete }: { plan: StudyPlanSummary; onDelete: () => void }) {
  const { colors } = useColorScheme();

  const weeks = plan.weekly_hours > 0 ? Math.ceil(plan.total_hours / plan.weekly_hours) : null;

  const handleShare = async () => {
    const lines = [`Plano de estudos: ${plan.title}`];
    if (plan.cargo) lines.push(`Cargo: ${plan.cargo}`);
    if (plan.orgao) lines.push(`Órgão: ${plan.orgao}`);
    await Share.share({ message: lines.join('\n'), title: plan.title });
  };

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 15,
        shadowColor: 'hsl(280,60%,40%)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 2,
      }}
    >
      {/* Top row: icon + title/cargo */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: 'rgba(220,53,69,0.1)',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FileText size={22} color="#c0392b" strokeWidth={1.8} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{ margin: 0, fontSize: 14.5, fontWeight: '700', color: colors.foreground, lineHeight: 20 }}
            numberOfLines={2}
          >
            {plan.title}
          </Text>
          {plan.cargo ? (
            <Text style={{ marginTop: 2, fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>
              {plan.cargo}
            </Text>
          ) : null}

          {/* Badges */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {plan.discipline_count > 0 && (
              <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: colors.muted }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                  {plan.discipline_count} disciplinas
                </Text>
              </View>
            )}
            {weeks && weeks > 0 && (
              <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: colors.muted }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                  {weeks} semanas
                </Text>
              </View>
            )}
            {plan.progress_pct > 0 && (
              <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: 'rgba(99,60,255,0.1)' }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: '#633cff' }}>
                  {Math.round(plan.progress_pct)}% feito
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Date */}
      <Text style={{ marginTop: 10, fontSize: 11, color: colors.mutedForeground }}>
        Gerado em {formatDate(plan.generated_at, "d 'de' MMM 'de' yyyy")}
      </Text>

      {/* Action buttons */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        {/* Baixar / Ver Plano */}
        <Pressable
          onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
          style={({ pressed }) => ({ flex: 1, borderRadius: 11, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}
          accessibilityRole="button"
          accessibilityLabel="Ver plano"
        >
          <LinearGradient
            colors={GRAD_BTN}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 40,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Download size={14} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700' }}>Baixar</Text>
          </LinearGradient>
        </Pressable>

        {/* Compartilhar */}
        <Pressable
          onPress={handleShare}
          style={({ pressed }) => ({
            flex: 1,
            height: 40,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: colors.border,
            backgroundColor: colors.card,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: pressed ? 0.85 : 1,
          })}
          accessibilityRole="button"
          accessibilityLabel="Compartilhar plano"
        >
          <Share2 size={14} color={colors.foreground} strokeWidth={2.2} />
          <Text style={{ color: colors.foreground, fontSize: 12.5, fontWeight: '700' }}>Compartilhar</Text>
        </Pressable>

        {/* Excluir — ícone apenas */}
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: 'rgba(220,38,38,0.3)',
            backgroundColor: 'rgba(220,38,38,0.06)',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
          accessibilityRole="button"
          accessibilityLabel="Excluir plano"
        >
          <Trash2 size={15} color="hsl(0,70%,46%)" strokeWidth={2} />
        </Pressable>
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
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
      >
        {/* Title row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
            Planos de Estudo
          </Text>
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            accessibilityRole="button"
            accessibilityLabel="Criar novo plano"
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              height: 36,
              paddingHorizontal: 14,
              borderRadius: 11,
              backgroundColor: 'rgba(255,255,255,0.2)',
              opacity: pressed ? 0.7 : 1,
              flexShrink: 0,
            })}
          >
            <Plus size={15} color="#fff" strokeWidth={2.4} />
            <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700' }}>Criar</Text>
          </Pressable>
        </View>

        <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 6, marginBottom: 0 }}>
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
            shadowOpacity: 0.25,
            shadowRadius: 16,
            elevation: 4,
          }}
        >
          <Search size={16} color={colors.mutedForeground} strokeWidth={2} />
          <TextInput
            placeholder="Buscar por concurso ou cargo..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, color: colors.foreground, fontSize: 13.5, padding: 0, margin: 0 }}
          />
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : plans.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
          <View
            style={{
              width: 76,
              height: 76,
              borderRadius: 22,
              backgroundColor: colors.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FileText size={36} color={colors.mutedForeground} strokeWidth={1.8} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>Nenhum plano ainda</Text>
            <Text style={{ marginTop: 6, fontSize: 12.5, color: colors.mutedForeground, textAlign: 'center', lineHeight: 19 }}>
              Gere seu primeiro plano de estudos personalizado com IA.
            </Text>
          </View>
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
