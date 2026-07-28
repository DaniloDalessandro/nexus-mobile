import { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
  Share,
  TextInput,
  ActivityIndicator,
} from 'react-native';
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
import { AppDialog } from '@/components/ui/AppDialog';

// Header gradient: 160deg deep purple → pink
const GRAD_HEADER = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;
// Button gradient: 135deg brand
const GRAD_BTN = ['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)'] as const;

function PlanCard({ plan, onDelete }: { plan: StudyPlanSummary; onDelete: () => void }) {
  const { colors } = useColorScheme();

  const weeks = plan.weekly_hours > 0 ? Math.ceil(plan.total_hours / plan.weekly_hours) : null;
  const displayTitle =
    plan.cargo && plan.title.includes(' - ')
      ? plan.title.slice(0, plan.title.lastIndexOf(' - '))
      : plan.title;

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
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        padding: 15,
        shadowColor: 'hsl(280,60%,40%)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 2,
      }}
    >
      {/* Top row: icon + title/cargo/badges + lixeira */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        {/* Icon container */}
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: 'rgba(205,57,57,0.1)',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FileText size={22} color="hsl(0,65%,50%)" strokeWidth={1.8} />
        </View>

        {/* Content */}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{ fontSize: 14.5, fontWeight: '700', color: colors.foreground, lineHeight: 20 }}
            numberOfLines={2}
          >
            {displayTitle}
          </Text>
          {plan.cargo ? (
            <Text
              style={{ marginTop: 2, fontSize: 12, color: colors.mutedForeground }}
              numberOfLines={1}
            >
              {plan.cargo}
            </Text>
          ) : null}
          {weeks !== null && weeks > 0 && (
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 99,
                  backgroundColor: colors.muted,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                  {weeks} semanas
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Date */}
      <Text style={{ marginTop: 10, fontSize: 11, color: colors.mutedForeground }}>
        Gerado em {formatDate(plan.generated_at, "d 'de' MMM 'de' yyyy")}
      </Text>

      {/* Action buttons — idêntico ao protótipo */}
      <View style={{ flexDirection: 'row', marginTop: 12, gap: 8 }}>
        {/* Baixar — gradiente brand */}
        <View style={{ flex: 1, height: 40, borderRadius: 11, overflow: 'hidden' }}>
          <LinearGradient
            colors={GRAD_BTN}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 11 }}
          />
          <Pressable
            onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
            accessibilityRole="button"
            accessibilityLabel="Baixar plano"
            style={({ pressed }) => ({
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: pressed ? 0.82 : 1,
            })}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Download size={14} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700' }}>Baixar</Text>
          </View>
        </View>

        {/* Compartilhar — borda cinza, fundo card */}
        <View
          style={{
            flex: 1,
            height: 40,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: colors.border,
            backgroundColor: colors.card,
          }}
        >
          <Pressable
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Compartilhar plano"
            style={({ pressed }) => ({
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: pressed ? 0.82 : 1,
            })}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Share2 size={14} color={colors.foreground} strokeWidth={2.2} />
            <Text
              style={{ fontSize: 12.5, fontWeight: '700', color: colors.foreground }}
              numberOfLines={1}
            >
              Compartilhar
            </Text>
          </View>
        </View>

        {/* Excluir — 40×40 */}
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: 'rgba(239,68,68,0.3)',
            backgroundColor: 'rgba(239,68,68,0.06)',
          }}
        >
          <Pressable
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityLabel="Excluir plano"
            style={({ pressed }) => ({
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: pressed ? 0.8 : 1,
            })}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trash2 size={15} color="hsl(0,70%,46%)" strokeWidth={2} />
          </View>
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
  const [deleteTarget, setDeleteTarget] = useState<StudyPlanSummary | null>(null);

  const {
    data: plans = [],
    isLoading,
    refetch,
    isFetching,
  } = useQuery<StudyPlanSummary[]>({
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

  const handleDelete = (plan: StudyPlanSummary) => setDeleteTarget(plan);

  const filtered = useMemo(() => {
    if (!search.trim()) return plans;
    const q = search.toLowerCase();
    return plans.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.cargo?.toLowerCase().includes(q) ||
        p.orgao?.toLowerCase().includes(q),
    );
  }, [plans, search]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_HEADER}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
      >
        {/* Title row */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
            Planos de Estudo
          </Text>
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            accessibilityRole="button"
            accessibilityLabel="Criar novo plano"
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              borderRadius: 11,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
              flexShrink: 0,
            })}
          >
            <Plus size={18} color="#fff" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Subtitle */}
        <Text style={{ marginTop: 6, fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>
          {plans.length} planos gerados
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

      {/* Content */}
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : plans.length === 0 ? (
        /* Empty state — fiel ao protótipo */
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}
        >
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
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
              Nenhum plano ainda
            </Text>
            <Text
              style={{
                marginTop: 6,
                fontSize: 12.5,
                color: colors.mutedForeground,
                textAlign: 'center',
                lineHeight: 19,
              }}
            >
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
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
                Nenhum resultado
              </Text>
              <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                Tente buscar por outro termo.
              </Text>
            </View>
          ) : (
            filtered.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onDelete={() => handleDelete(plan)} />
            ))
          )}
        </ScrollView>
      )}

      <AppDialog
        visible={!!deleteTarget}
        title="Excluir plano"
        message={`Deseja excluir "${deleteTarget?.title}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onDismiss={() => setDeleteTarget(null)}
      />
    </View>
  );
}
