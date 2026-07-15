import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, Share, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, Download, Share2, ChevronRight, Plus, BookOpen } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { StudyPlan } from '@/types/studyPlan';
import { toastSuccess, toastError } from '@/components/ui/Toast';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;

function buildPlanHTML(plan: StudyPlan): string {
  const disciplines = plan.disciplines.map((d) => {
    const topics = d.topics.map((t) =>
      `<li style="margin:4px 0;color:${t.is_done ? '#6b7280' : '#111827'};text-decoration:${t.is_done ? 'line-through' : 'none'}">${t.name}</li>`
    ).join('');
    return `
      <div style="margin-bottom:20px;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#4338ca;padding:10px 14px">
          <span style="color:white;font-weight:700;font-size:14px">${d.name}</span>
          <span style="color:rgba(255,255,255,0.7);font-size:12px;margin-left:8px">${d.total_hours}h</span>
        </div>
        <ul style="margin:0;padding:12px 14px 12px 28px">${topics}</ul>
      </div>`;
  }).join('');

  const pct = plan.disciplines.reduce((s, d) => s + d.topics.length, 0) > 0
    ? Math.round(plan.disciplines.reduce((s, d) => s + d.topics.filter(t => t.is_done).length, 0)
        / plan.disciplines.reduce((s, d) => s + d.topics.length, 0) * 100)
    : 0;

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
  <style>body{font-family:Arial,sans-serif;margin:0;padding:24px;color:#111827}
  h1{font-size:22px;margin-bottom:4px}
  .meta{color:#6b7280;font-size:13px;margin-bottom:20px}
  .kpi{display:flex;gap:12px;margin-bottom:24px}
  .kpi-card{flex:1;background:#f3f4f6;border-radius:8px;padding:12px;text-align:center}
  .kpi-val{font-size:20px;font-weight:700;color:#4338ca}
  .kpi-lbl{font-size:11px;color:#6b7280;margin-top:2px}
  </style></head><body>
  <h1>${plan.title}</h1>
  <p class="meta">${[plan.orgao, plan.cargo].filter(Boolean).join(' · ')}</p>
  <div class="kpi">
    <div class="kpi-card"><div class="kpi-val">${pct}%</div><div class="kpi-lbl">Progresso</div></div>
    <div class="kpi-card"><div class="kpi-val">${plan.total_hours}h</div><div class="kpi-lbl">Total</div></div>
    <div class="kpi-card"><div class="kpi-val">${plan.daily_hours}h</div><div class="kpi-lbl">Por dia</div></div>
    <div class="kpi-card"><div class="kpi-val">${plan.disciplines.length}</div><div class="kpi-lbl">Disciplinas</div></div>
  </div>
  ${plan.strategy ? `<p style="background:#f3f4f6;border-radius:8px;padding:12px;font-size:13px;color:#374151;margin-bottom:24px">${plan.strategy}</p>` : ''}
  ${disciplines}
  <p style="margin-top:32px;color:#9ca3af;font-size:11px;text-align:center">Gerado por NexusAI • ${new Date().toLocaleDateString('pt-BR')}</p>
  </body></html>`;
}

function PlanCard({ plan }: { plan: StudyPlan }) {
  const { colors } = useColorScheme();
  const [downloading, setDownloading] = useState(false);

  const totalTopics = plan.disciplines.reduce((s, d) => s + d.topics.length, 0);
  const doneTopics  = plan.disciplines.reduce((s, d) => s + d.topics.filter(t => t.is_done).length, 0);
  const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const detail = await StudyPlanAPI.detail(plan.id);
      const { uri } = await Print.printToFileAsync({ html: buildPlanHTML(detail) });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: plan.title });
      } else {
        toastError('Compartilhamento não disponível neste dispositivo');
      }
    } catch {
      toastError('Erro ao gerar PDF');
    } finally {
      setDownloading(false);
    }
  };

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
    <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
      {/* Tap area → detail */}
      <Pressable
        onPress={() => router.push(`/plano-estudos/${plan.id}` as any)}
        style={({ pressed }) => ({ padding: 16, gap: 10, opacity: pressed ? 0.85 : 1 })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }} numberOfLines={2}>
              {plan.title}
            </Text>
            {plan.orgao ? <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{plan.orgao}</Text> : null}
            {plan.cargo ? <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>{plan.cargo}</Text> : null}
          </View>
          <ChevronRight size={18} color={colors.mutedForeground} />
        </View>

        {/* KPIs */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            { label: `${pct}%`, sub: 'progresso' },
            { label: `${plan.total_hours}h`, sub: 'total' },
            { label: `${plan.disciplines.length}`, sub: 'disciplinas' },
          ].map((k) => (
            <View key={k.sub} style={{ flex: 1, backgroundColor: colors.muted, borderRadius: 10, padding: 8, alignItems: 'center', gap: 2 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: colors.foreground }}>{k.label}</Text>
              <Text style={{ fontSize: 10, color: colors.mutedForeground }}>{k.sub}</Text>
            </View>
          ))}
        </View>

        {/* Progress bar */}
        <View style={{ height: 5, backgroundColor: colors.muted, borderRadius: 3, overflow: 'hidden' }}>
          <View style={{ width: `${pct}%`, height: '100%', backgroundColor: colors.primary, borderRadius: 3 }} />
        </View>
      </Pressable>

      {/* Actions */}
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border }}>
        <Pressable
          onPress={handleDownload}
          disabled={downloading}
          style={({ pressed }) => ({
            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            gap: 6, paddingVertical: 12,
            opacity: pressed || downloading ? 0.7 : 1,
          })}
        >
          {downloading
            ? <ActivityIndicator size={14} color={colors.primary} />
            : <Download size={16} color={colors.primary} strokeWidth={2} />
          }
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.primary }}>
            {downloading ? 'Gerando...' : 'Download PDF'}
          </Text>
        </Pressable>

        <View style={{ width: 1, backgroundColor: colors.border }} />

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => ({
            flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            gap: 6, paddingVertical: 12,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Share2 size={16} color={colors.primary} strokeWidth={2} />
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.primary }}>Compartilhar</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function PlanosScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const { data: plans = [], isLoading, refetch, isFetching } = useQuery<StudyPlan[]>({
    queryKey: ['study-plans'],
    queryFn: () => StudyPlanAPI.list(),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 18 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.2 }}>
              Planos de Estudo
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
              {plans.length} plano{plans.length !== 1 ? 's' : ''} criado{plans.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/plano-estudos/gerar')}
            style={({ pressed }) => ({
              backgroundColor: 'rgba(255,255,255,0.18)',
              borderRadius: 20, padding: 10,
              opacity: pressed ? 0.8 : 1,
            })}
            accessibilityLabel="Gerar novo plano"
          >
            <Plus size={20} color="#fff" strokeWidth={2.5} />
          </Pressable>
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : plans.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
          <View style={{ width: 80, height: 80, borderRadius: 24, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={40} color={colors.mutedForeground} strokeWidth={1.5} />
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
              colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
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
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} colors={['#4338ca']} tintColor="#4338ca" />}
        >
          {plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
        </ScrollView>
      )}
    </View>
  );
}
