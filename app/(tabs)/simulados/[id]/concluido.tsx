import { View, Text, ScrollView, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  FileText,
  Trophy,
  Sparkles,
  ChevronRight,
  Home,
  XCircle,
  AlertCircle,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '@/components/layout/BackButton';
import { useQuery } from '@tanstack/react-query';
import { SimuladosAPI } from '@/api/simulados';

const GRAD_DEEP = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

function pctColor(pct: number): string {
  if (pct >= 70) return '#22c55e';
  if (pct >= 50) return '#f59e0b';
  return '#ef4444';
}

function formatTime(seconds: number): string {
  if (!seconds || seconds < 1) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${s}s`;
  return `${s}s`;
}

type ActionKey = 'gabarito' | 'ranking' | 'feedback';

export default function SimuladoConcluidoScreen() {
  const { id, participationId, percentage, correct, wrong, unanswered, total, time } =
    useLocalSearchParams<{
      id: string;
      participationId: string;
      percentage: string;
      correct: string;
      wrong: string;
      unanswered: string;
      total: string;
      time: string;
    }>();

  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const pct = Math.max(0, Math.min(100, Number(percentage ?? '0')));
  const correctCount = Number(correct ?? '0');
  const wrongCount = Number(wrong ?? '0');
  const unansweredCount = Number(unanswered ?? '0');
  const totalQuestions = Number(total ?? '0');
  const timeSeconds = Number(time ?? '0');
  const accent = pctColor(pct);

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const actions: {
    key: ActionKey;
    label: string;
    desc: string;
    icon: React.ElementType;
    color: string;
    bg: string;
    href: string;
  }[] = [
    {
      key: 'gabarito',
      label: 'Ver gabarito',
      desc: 'Confira cada questão, alternativa correta e suas respostas',
      icon: FileText,
      color: '#4338ca',
      bg: 'rgba(67,56,202,0.10)',
      href: `/simulados/${id}/gabarito/${participationId}`,
    },
    {
      key: 'ranking',
      label: 'Ver ranking',
      desc: 'Veja sua posição em relação aos outros participantes',
      icon: Trophy,
      color: '#ca8a04',
      bg: 'rgba(202,138,4,0.10)',
      href: `/simulados/${id}/ranking`,
    },
    {
      key: 'feedback',
      label: 'Análise do Prof. Nexus',
      desc: 'Receba o diagnóstico personalizado da IA sobre seu desempenho',
      icon: Sparkles,
      color: '#7c3aed',
      bg: 'rgba(124,58,237,0.10)',
      href: `/simulados/${id}/feedback`,
    },
  ];

  const goHome = () => {
    router.replace('/(tabs)' as any);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 24 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <BackButton variant="gradient" fallbackHref="/(tabs)/simulados" onPress={goHome} />
            <Text
              style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}
              numberOfLines={1}
            >
              Simulado concluído
            </Text>
          </View>

          {/* Hero comemoração */}
          <View style={{ alignItems: 'center', gap: 10, paddingTop: 8, paddingBottom: 4 }}>
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                backgroundColor: 'rgba(255,255,255,0.18)',
                borderWidth: 3,
                borderColor: 'rgba(255,255,255,0.30)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={44} color="#fff" strokeWidth={2.4} />
            </View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}>
              Parabéns!
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: 'rgba(255,255,255,0.78)',
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              Você concluiu o simulado{quiz?.title ? ` “${quiz.title}”` : ''}.
            </Text>
          </View>

          {/* Nota em destaque */}
          <View
            style={{
              marginTop: 18,
              backgroundColor: 'rgba(0,0,0,0.20)',
              borderRadius: 18,
              paddingHorizontal: 20,
              paddingVertical: 16,
              alignItems: 'center',
              gap: 6,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.12)',
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: 'rgba(255,255,255,0.72)',
                letterSpacing: 1,
              }}
            >
              SUA NOTA
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text style={{ fontSize: 44, fontWeight: '900', color: '#fff', letterSpacing: -1 }}>
                {pct.toFixed(0)}
              </Text>
              <Text style={{ fontSize: 22, fontWeight: '800', color: 'rgba(255,255,255,0.78)' }}>
                %
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>
              {correctCount} de {totalQuestions} questões corretas
            </Text>
          </View>
        </LinearGradient>

        {/* Stats grid */}
        <View
          style={{
            paddingHorizontal: 16,
            marginTop: 16,
            flexDirection: 'row',
            gap: 10,
          }}
        >
          <StatCard
            icon={<Target size={18} color={accent} strokeWidth={2.4} />}
            bg={`${accent}18`}
            value={`${correctCount}`}
            label="Acertos"
            color={accent}
          />
          <StatCard
            icon={<XCircle size={18} color="#ef4444" strokeWidth={2.4} />}
            bg="rgba(239,68,68,0.10)"
            value={`${wrongCount}`}
            label="Erros"
            color="#ef4444"
          />
          <StatCard
            icon={<AlertCircle size={18} color="#f59e0b" strokeWidth={2.4} />}
            bg="rgba(245,158,11,0.10)"
            value={`${unansweredCount}`}
            label="Em branco"
            color="#f59e0b"
          />
          <StatCard
            icon={<Clock size={18} color={colors.primary ?? '#4338ca'} strokeWidth={2.4} />}
            bg="rgba(67,56,202,0.10)"
            value={formatTime(timeSeconds)}
            label="Tempo"
            color={colors.primary ?? '#4338ca'}
          />
        </View>

        {/* Progresso visual */}
        <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 14,
              padding: 14,
              borderWidth: 1,
              borderColor: colors.border,
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={15} color={colors.mutedForeground} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: colors.mutedForeground,
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                }}
              >
                Distribuição das respostas
              </Text>
            </View>
            <View
              style={{
                height: 12,
                borderRadius: 6,
                overflow: 'hidden',
                flexDirection: 'row',
                backgroundColor: colors.muted,
              }}
            >
              <View
                style={{
                  width: `${totalQuestions ? (correctCount / totalQuestions) * 100 : 0}%`,
                  backgroundColor: accent,
                }}
              />
              <View
                style={{
                  width: `${totalQuestions ? (wrongCount / totalQuestions) * 100 : 0}%`,
                  backgroundColor: '#ef4444',
                }}
              />
              <View
                style={{
                  width: `${totalQuestions ? (unansweredCount / totalQuestions) * 100 : 0}%`,
                  backgroundColor: '#f59e0b',
                }}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
              <Legend color={accent} label={`Acertos (${correctCount})`} />
              <Legend color="#ef4444" label={`Erros (${wrongCount})`} />
              <Legend color="#f59e0b" label={`Em branco (${unansweredCount})`} />
            </View>
          </View>
        </View>

        {/* Próximos passos / ações */}
        <View style={{ paddingHorizontal: 16, marginTop: 24, gap: 10 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: colors.mutedForeground,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            Próximos passos
          </Text>

          {actions.map((a) => {
            const Icon = a.icon;
            return (
              <Pressable
                key={a.key}
                onPress={() => router.push(a.href as any)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  opacity: pressed ? 0.85 : 1,
                })}
                accessibilityRole="button"
                accessibilityLabel={a.label}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    backgroundColor: a.bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} color={a.color} strokeWidth={2.2} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
                    {a.label}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, lineHeight: 17 }}>
                    {a.desc}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.mutedForeground} strokeWidth={2.4} />
              </Pressable>
            );
          })}
        </View>

        {/* Botão "Ir para o início" */}
        <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
          <Pressable
            onPress={goHome}
            accessibilityRole="button"
            accessibilityLabel="Ir para o início"
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              paddingVertical: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.muted,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Home size={18} color={colors.foreground} strokeWidth={2.2} />
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
              Ir para o início
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({
  icon,
  value,
  label,
  bg,
  color,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  bg: string;
  color: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        gap: 6,
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        backgroundColor: bg,
        alignItems: 'center',
      }}
    >
      {icon}
      <Text style={{ fontSize: 17, fontWeight: '800', color }}>{value}</Text>
      <Text
        style={{ fontSize: 11, fontWeight: '600', color, textAlign: 'center', letterSpacing: 0.2 }}
      >
        {label}
      </Text>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 11, fontWeight: '600', color: '#475569' }}>{label}</Text>
    </View>
  );
}
