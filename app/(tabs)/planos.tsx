import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Share, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Brain, Share2, Plus, BookOpen, Search, Trash2,
  MoreVertical, Calendar, Play,
} from 'lucide-react-native';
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
const GRAD_SHARE = ['#6b38f2', '#8b5cf6'] as const;
const GRAD_DELETE = ['#dc2626', '#ef4444'] as const;

function PlanCard({ plan, onDelete }: { plan: StudyPlanSummary; onDelete: () => void }) {
  const { colors } = useColorScheme();

  const handleShare = async () => {
    const lines = [`Plano de estudos: ${plan.title}`];
    if (plan.cargo) lines.push(`Cargo: ${plan.cargo}`);
    if (plan.orgao) lines.push(`Órgão: ${plan.orgao}`);
    await Share.share({ message: lines.join('\n'), title: plan.title });
  };

  const openMenu = () => {
    Alert.alert(plan.title, undefined, [
      {
        text: 'Compartilhar',
        onPress: handleShare,
      },
      {
        text: 'Excluir plano',
        style: 'destructive',
        onPress: onDelete,
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 18,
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
      {/* Header — título + menu ⋮ */}
      <View style={{ padding: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 4, paddingRight: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <BookOpen size={16} color={colors.primary ?? '#6b38f2'} strokeWidth={2.4} />
            <Text
              style={{ fontSize: 16, fontWeight: '800', color: colors.foreground, letterSpacing: -0.2 }}
              numberOfLines={2}
            >
              {plan.title}
            </Text>
          </View>
          {plan.cargo ? (
            <Text
              style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginTop: 4 }}
              numberOfLines={1}
            >
              {plan.cargo}
            </Text>
          ) : null}
          {plan.orgao ? (
            <Text style={{ fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>
              {plan.orgao}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={openMenu}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          style={({ pressed }) => ({
            width: 32,
            height: 32,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.muted : 'transparent',
            flexShrink: 0,
          })}
        >
          <MoreVertical size={18} color={colors.mutedForeground} strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* Data */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Calendar size={13} color={colors.mutedForeground} strokeWidth={2} />
        <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }}>
          {formatDate(plan.generated_at, "d 'de' MMM 'de' yyyy")}
        </Text>
      </View>

{/* Separador */}
      <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 16 }} />

      {/* Ver Plano — centralizado */}
      <Pressable
        onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        accessibilityRole="button"
        accessibilityLabel="Ver plano"
      >
        <LinearGradient
          colors={GRAD_BTN}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingVertical: 14,
            marginHorizontal: 16,
            marginTop: 14,
            borderRadius: 12,
          }}
        >
          <Play size={14} color="#fff" fill="#fff" strokeWidth={0} />
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>Ver Plano</Text>
        </LinearGradient>
      </Pressable>

      {/* Ações inferiores — botões preenchidos lado a lado */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 16, paddingTop: 14, gap: 10 }}>
        <Pressable
          onPress={handleShare}
          accessibilityRole="button"
          accessibilityLabel="Compartilhar plano"
          style={({ pressed }) => ({ flex: 1, borderRadius: 12, overflow: 'hidden', opacity: pressed ? 0.88 : 1 })}
        >
          <LinearGradient
            colors={GRAD_SHARE}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              paddingVertical: 13,
              borderRadius: 12,
            }}
          >
            <Share2 size={15} color="#fff" strokeWidth={2.2} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#fff' }}>Compartilhar</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Excluir plano"
          style={({ pressed }) => ({ flex: 1, borderRadius: 12, overflow: 'hidden', opacity: pressed ? 0.88 : 1 })}
        >
          <LinearGradient
            colors={GRAD_DELETE}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              paddingVertical: 13,
              borderRadius: 12,
            }}
          >
            <Trash2 size={15} color="#fff" strokeWidth={2.2} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#fff' }}>Excluir</Text>
          </LinearGradient>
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
