import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ChevronDown, ChevronRight, Check, Clock, BookOpen } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { StudyPlan, StudyPlanDiscipline } from '@/types/studyPlan';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;

function DisciplineCard({ disc, planId, onToggle }: {
  disc: StudyPlanDiscipline;
  planId: string;
  onToggle: (topicId: string, isDone: boolean) => void;
}) {
  const { colors } = useColorScheme();
  const [open, setOpen] = useState(false);
  const done = disc.topics.filter((t) => t.is_done).length;

  return (
    <View style={{ borderRadius: 14, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', backgroundColor: colors.card }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>{disc.name}</Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
            {done}/{disc.topics.length} tópicos · {disc.total_hours}h
          </Text>
        </View>
        {open ? <ChevronDown size={18} color={colors.mutedForeground} /> : <ChevronRight size={18} color={colors.mutedForeground} />}
      </Pressable>

      {open && (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.border }}>
          {disc.topics.map((topic) => (
            <Pressable
              key={topic.id}
              onPress={() => onToggle(topic.id, topic.is_done)}
              style={({ pressed }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 12,
                paddingHorizontal: 14, paddingVertical: 12,
                borderBottomWidth: 1, borderBottomColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View style={{
                width: 22, height: 22, borderRadius: 6,
                borderWidth: 1.5,
                borderColor: topic.is_done ? colors.primary : colors.border,
                backgroundColor: topic.is_done ? colors.primary : 'transparent',
                alignItems: 'center', justifyContent: 'center',
              }}>
                {topic.is_done && <Check size={12} color="white" strokeWidth={3} />}
              </View>
              <Text style={{
                flex: 1, fontSize: 13, color: topic.is_done ? colors.mutedForeground : colors.foreground,
                textDecorationLine: topic.is_done ? 'line-through' : 'none',
              }}>
                {topic.name}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export default function PlanoDetalheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    StudyPlanAPI.detail(id).then(setPlan).finally(() => setLoading(false));
  }, [id]);

  const handleToggle = async (topicId: string, wasDone: boolean) => {
    if (!plan) return;
    const { is_done } = await StudyPlanAPI.toggleTopic(plan.id, topicId);
    setPlan((prev) => prev ? {
      ...prev,
      disciplines: prev.disciplines.map((d) => ({
        ...d,
        topics: d.topics.map((t) => t.id === topicId ? { ...t, is_done } : t),
      })),
    } : prev);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground }}>Plano não encontrado.</Text>
      </View>
    );
  }

  const totalTopics = plan.disciplines.reduce((s, d) => s + d.topics.length, 0);
  const doneTopics  = plan.disciplines.reduce((s, d) => s + d.topics.filter((t) => t.is_done).length, 0);
  const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 20 }}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({
            width: 38, height: 38, borderRadius: 11,
            backgroundColor: 'rgba(255,255,255,0.14)',
            borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
            alignItems: 'center', justifyContent: 'center',
            opacity: pressed ? 0.7 : 1, marginBottom: 12,
          })}
        >
          <ArrowLeft size={18} color="white" />
        </Pressable>

        <Text style={{ fontSize: 20, fontWeight: '800', color: 'white', letterSpacing: -0.3 }} numberOfLines={2}>
          {plan.title}
        </Text>
        {plan.orgao ? <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>{plan.orgao}</Text> : null}
        {plan.cargo ? <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>{plan.cargo}</Text> : null}

        {/* Progress bar */}
        <View style={{ marginTop: 16, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{doneTopics}/{totalTopics} tópicos concluídos</Text>
            <Text style={{ fontSize: 12, color: 'white', fontWeight: '700' }}>{pct}%</Text>
          </View>
          <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' }}>
            <View style={{ width: `${pct}%`, height: '100%', backgroundColor: 'white', borderRadius: 3 }} />
          </View>
        </View>
      </LinearGradient>

      {/* KPIs */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, gap: 10 }}>
        {[
          { icon: <Clock size={16} color={colors.primary} />, label: 'Total', value: `${plan.total_hours}h` },
          { icon: <Clock size={16} color={colors.primary} />, label: 'Por dia', value: `${plan.daily_hours}h` },
          { icon: <BookOpen size={16} color={colors.primary} />, label: 'Disciplinas', value: String(plan.disciplines.length) },
        ].map((k) => (
          <View key={k.label} style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center', gap: 4 }}>
            {k.icon}
            <Text style={{ fontSize: 16, fontWeight: '800', color: colors.foreground }}>{k.value}</Text>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{k.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 10 }}>
        {plan.strategy ? (
          <View style={{ backgroundColor: colors.muted, borderRadius: 12, padding: 14, marginBottom: 4 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground, lineHeight: 18 }}>{plan.strategy}</Text>
          </View>
        ) : null}

        {plan.disciplines.map((disc) => (
          <DisciplineCard key={disc.id} disc={disc} planId={plan.id} onToggle={handleToggle} />
        ))}
      </ScrollView>
    </View>
  );
}
