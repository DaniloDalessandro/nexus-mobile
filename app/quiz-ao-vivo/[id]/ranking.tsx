import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Home, Clock, Zap, Check, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { LiveQuizRankingEntry } from '@/types/liveQuiz';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/hooks/useAuth';

const GRAD_DEEP = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)'] as const;

const MEDAL_COLORS = ['#f59e0b', '#9ca3af', '#b45309'];
const MEDAL_LABELS = ['1º', '2º', '3º'];

function PodiumCard({ entry, rank }: { entry: LiveQuizRankingEntry; rank: number }) {
  const { colors } = useColorScheme();
  const medalColor = MEDAL_COLORS[rank] ?? colors.mutedForeground;
  const size = rank === 0 ? 68 : 54;

  return (
    <View style={[styles.podiumCard, rank === 0 && styles.podiumCardFirst]}>
      <View
        style={[styles.medalBadge, { backgroundColor: medalColor + '22', borderColor: medalColor }]}
      >
        <Trophy size={rank === 0 ? 22 : 18} color={medalColor} strokeWidth={2} />
      </View>
      <Avatar url={entry.avatar_url} name={entry.name} size={size} />
      <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={2}>
        {entry.name}
      </Text>
      <Text style={[styles.podiumScore, { color: medalColor }]}>{entry.score.toFixed(1)} pts</Text>
      <Text style={[styles.podiumPos, { color: medalColor }]}>{MEDAL_LABELS[rank]}</Text>
    </View>
  );
}

function RankRow({ entry, isMe }: { entry: LiveQuizRankingEntry; isMe: boolean }) {
  const { colors } = useColorScheme();
  return (
    <View
      style={[
        styles.rankRow,
        { borderBottomColor: colors.border },
        isMe && { backgroundColor: colors.primary + '12' },
      ]}
    >
      <Text style={[styles.rankPos, { color: colors.mutedForeground }]}>{entry.position}.</Text>
      <Avatar url={entry.avatar_url} name={entry.name} size={36} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={[styles.rankName, { color: colors.foreground }]} numberOfLines={1}>
          {entry.name}
          {isMe ? ' (você)' : ''}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 2 }}>
          <View style={styles.statItem}>
            <Check size={11} color={colors.success} strokeWidth={2.5} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {entry.correct_count}
            </Text>
          </View>
          <View style={styles.statItem}>
            <X size={11} color={colors.destructive} strokeWidth={2.5} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {entry.wrong_count}
            </Text>
          </View>
          {entry.speed_bonus_count > 0 && (
            <View style={styles.statItem}>
              <Zap size={11} color="#f59e0b" strokeWidth={2} />
              <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                {entry.speed_bonus_count}
              </Text>
            </View>
          )}
          <View style={styles.statItem}>
            <Clock size={11} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {entry.avg_response_time.toFixed(1)}s
            </Text>
          </View>
        </View>
      </View>
      <Text style={[styles.rankScore, { color: colors.primary }]}>{entry.score.toFixed(1)}</Text>
    </View>
  );
}

export default function RankingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['live-quiz-ranking', id],
    queryFn: () => LiveQuizAPI.ranking(id!),
    enabled: !!id,
  });

  const ranking = data?.ranking ?? [];
  const top3 = ranking.slice(0, 3);

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View
          style={{
            paddingTop: insets.top + 20,
            paddingBottom: 28,
            paddingHorizontal: 20,
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Trophy size={32} color="#f59e0b" strokeWidth={2} />
          <Text style={styles.mainTitle}>{data?.quiz_name ?? 'Resultado Final'}</Text>
          <Text style={styles.mainSub}>
            {ranking.length} participante{ranking.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Podium */}
        {top3.length > 0 && (
          <View style={styles.podium}>
            {top3[1] && <PodiumCard entry={top3[1]} rank={1} />}
            {top3[0] && <PodiumCard entry={top3[0]} rank={0} />}
            {top3[2] && <PodiumCard entry={top3[2]} rank={2} />}
          </View>
        )}

        {/* Full ranking */}
        <View
          style={[styles.rankCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.rankCardTitle, { color: colors.mutedForeground }]}>
            Classificação completa
          </Text>
          {ranking.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Nenhum participante no ranking.
            </Text>
          ) : (
            ranking.map((entry) => (
              <RankRow
                key={entry.id}
                entry={entry}
                isMe={
                  user
                    ? entry.name.includes(user.email) ||
                      String(entry.position) ===
                        String(data?.ranking.findIndex((r) => r.id === entry.id)! + 1)
                    : false
                }
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Bottom */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.replace('/quiz-ao-vivo/' as any)}
          activeOpacity={0.82}
          style={[styles.homeBtn, { backgroundColor: colors.primary }]}
        >
          <Home size={18} color="#fff" strokeWidth={2} />
          <Text style={styles.homeBtnText}>Voltar ao início</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mainTitle: { fontSize: 22, fontWeight: '900', color: '#fff', textAlign: 'center' },
  mainSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 12,
    marginBottom: 20,
    paddingVertical: 8,
  },
  podiumCard: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
    maxWidth: 110,
  },
  podiumCardFirst: {
    marginBottom: 16,
  },
  medalBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podiumName: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  podiumScore: { fontSize: 13, fontWeight: '800' },
  podiumPos: { fontSize: 11, fontWeight: '700' },
  rankCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 2,
  },
  rankCardTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  rankPos: { fontSize: 14, fontWeight: '700', width: 28, textAlign: 'center' },
  rankName: { fontSize: 14, fontWeight: '700' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: { fontSize: 11 },
  rankScore: { fontSize: 15, fontWeight: '800', minWidth: 48, textAlign: 'right' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  homeBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
