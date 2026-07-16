import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Share, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, Share2, Plus, BookOpen, FileText, Search, Trash2 } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { StudyPlan } from '@/types/studyPlan';
import { formatDate } from '@/utils/date';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { Alert } from 'react-native';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;
const GRAD_BTN = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

function PlanCard({ plan, onDelete }: { plan: StudyPlan; onDelete: () => void }) {
  const { colors } = useColorScheme();

  const totalTopics = plan.disciplines.reduce((s, d) => s + d.topics.length, 0);
  const doneTopics  = plan.disciplines.reduce((s, d) => s + d.topics.filter(t => t.is_done).length, 0);
  const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;
  const weeks = plan.weekly_hours > 0 ? Math.ceil(plan.total_hours / plan.weekly_hours) : null;

  const handleShare = async () => {
    const text = [
      `📚 ${plan.title}`,
      plan.orgao ? `🏛 ${plan.orgao}` : '',
      plan.cargo ? `💼 ${plan.cargo}` : '',
      `📊 Progresso: ${pct}%`,
      `⏱ Carga horária: ${plan.total_hours}h total · ${plan.daily_hours}h/dia`,
      `📖 ${plan.disciplines.length} disciplinas`,
    ].filter(Boolean).join('\n');
    await Share.share({ message: text, title: plan.title });
  };

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        shadowColor: '#7a1abf',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 20,
        elevation: 4,
        overflow: 'hidden',
      }}
    >
      {/* Main pressable area */}
      <Pressable
        onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
        style={({ pressed }) => ({ padding: 16, gap: 12, opacity: pressed ? 0.92 : 1 })}
      >
        {/* Header row: icon + title/cargo */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              backgroundColor: '#fce7f3',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FileText size={22} color="#ec4899" strokeWidth={1.8} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text
              style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, lineHeight: 20 }}
              numberOfLines={2}
            >
              {plan.title}
            </Text>
            {plan.cargo ? (
              <Text style={{ fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>
                {plan.cargo}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Chips row */}
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <View style={{ backgroundColor: '#ede9fe', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#6d28d9' }}>
              {plan.disciplines.length} disciplina{plan.disciplines.length !== 1 ? 's' : ''}
            </Text>
          </View>
          {weeks !== null && (
            <View style={{ backgroundColor: '#dbeafe', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: '#1d4ed8' }}>
                {weeks} semana{weeks !== 1 ? 's' : ''}
              </Text>
            </View>
          )}
          <View style={{ backgroundColor: '#fef3c7', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#d97706' }}>
              {plan.total_hours}h total
            </Text>
          </View>
        </View>

        {/* Generated date */}
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
          Gerado em {formatDate(plan.generated_at, "d 'de' MMM yyyy")}
        </Text>
      </Pressable>

      {/* Action row */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingHorizontal: 12,
          paddingVertical: 10,
          gap: 8,
        }}
      >
        <Pressable
          onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
          style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}
        >
          <LinearGradient
            colors={GRAD_BTN}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 38,
              borderRadius: 10,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <BookOpen size={14} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Ver Plano</Text>
          </LinearGradient>
        </Pressable>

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
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground }}>Compartilhar</Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => ({
            width: 38,
            height: 38,
            borderRadius: 10,
            borderWidth: 1.5,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Trash2 size={16} color={colors.destructive} strokeWidth={2} />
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

  const { data: plans = [], isLoading, refetch, isFetching } = useQuery<StudyPlan[]>({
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

  const handleDelete = (plan: StudyPlan) => {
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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
              Planos de Estudo
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
              {plans.length} plano{plans.length !== 1 ? 's' : ''} gerado{plans.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: 20,
              paddingHorizontal: 14,
              paddingVertical: 8,
              opacity: pressed ? 0.8 : 1,
            })}
            accessibilityLabel="Gerar novo plano"
          >
            <Plus size={16} color="#fff" strokeWidth={2.5} />
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Criar</Text>
          </Pressable>
        </View>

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
            height: 46,
            marginTop: 14,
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
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}
          >
            <LinearGradient
              colors={GRAD}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingVertical: 14, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <Brain size={18} color="white" strokeWidth={2} />
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Gerar Plano com IA</Text>
            </LinearGradient>
          </Pressable>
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
