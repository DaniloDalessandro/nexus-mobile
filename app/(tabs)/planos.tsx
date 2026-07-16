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
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: 'hsl(280, 60%, 40%)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 3,
        overflow: 'hidden',
      }}
    >
      {/* Main pressable area */}
      <Pressable
        onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
        style={({ pressed }) => ({ padding: 15, gap: 10, opacity: pressed ? 0.92 : 1 })}
      >
        {/* Header row: icon + title/cargo/chips */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: 'hsl(0, 72%, 55%, 0.1)',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FileText size={22} color="hsl(0, 65%, 50%)" strokeWidth={1.8} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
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
            {/* Chips */}
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
              <View style={{ backgroundColor: colors.muted, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                  {plan.disciplines.length} disciplina{plan.disciplines.length !== 1 ? 's' : ''}
                </Text>
              </View>
              {weeks !== null && (
                <View style={{ backgroundColor: colors.muted, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                    {weeks} semana{weeks !== 1 ? 's' : ''}
                  </Text>
                </View>
              )}
              <View style={{ backgroundColor: `${colors.primary}1a`, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.primary }}>
                  {plan.total_hours}h total
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Generated date */}
        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
          Gerado em {formatDate(plan.generated_at, "d 'de' MMM yyyy")}
        </Text>

        {/* Action row */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 2,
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
              height: 40,
              borderRadius: 11,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <BookOpen size={14} color="#fff" strokeWidth={2.2} />
            <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700' }}>Ver Plano</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => ({
            flex: 1,
            height: 40,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: colors.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Share2 size={14} color={colors.foreground} strokeWidth={2} />
          <Text style={{ fontSize: 12.5, fontWeight: '700', color: colors.foreground }}>Compartilhar</Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 11,
            borderWidth: 1.5,
            borderColor: 'hsl(0, 84%, 60%, 0.3)',
            backgroundColor: 'hsl(0, 84%, 60%, 0.06)',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Trash2 size={15} color="hsl(0, 70%, 46%)" strokeWidth={2} />
        </Pressable>
      </View>
      </Pressable>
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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
            Planos de Estudo
          </Text>
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: 11,
              height: 36,
              paddingHorizontal: 14,
              opacity: pressed ? 0.8 : 1,
            })}
            accessibilityLabel="Gerar novo plano"
          >
            <Plus size={16} color="#fff" strokeWidth={2.5} />
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Criar</Text>
          </Pressable>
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
