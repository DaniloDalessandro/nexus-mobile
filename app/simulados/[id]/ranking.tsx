import { View, Text, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Medal, Trophy, Users } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { RankingSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatPercent, formatNumber } from '@/utils/format';
import { secondsToTimer } from '@/utils/date';
import { RankingEntry } from '@/types/quiz';

export default function RankingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();

  const { data: rankingData, isLoading, error } = useQuery({
    queryKey: ['ranking', id],
    queryFn: () => SimuladosAPI.ranking(id!),
    enabled: !!id,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Ranking" />
        <RankingSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Ranking" />
        <EmptyState
          title="Erro"
          description={(error as Error).message}
          actionLabel="Voltar"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const list: RankingEntry[] = rankingData?.ranking ?? [];
  const mine = list.find((r) => r.is_me);
  const podium = list.slice(0, 3);
  const rest = list.slice(3);

  const medalColor = (position: number) =>
    position === 1 ? '#FFD700' : position === 2 ? '#C0C0C0' : '#CD7F32';

  return (
    <View className="flex-1 bg-background">
      <Header title="Ranking" />

      {/* Stats bar */}
      {rankingData?.quiz && (
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: 16,
            paddingVertical: 10,
            gap: 16,
            backgroundColor: colors.card,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Users size={14} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {rankingData.quiz.total_participants} participantes
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Trophy size={14} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {rankingData.quiz.completed_count} finalizados
            </Text>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 14, gap: 10 }}>
        {/* My position card */}
        {mine && (
          <View
            style={{
              backgroundColor: `${colors.primary}12`,
              borderRadius: 16,
              padding: 14,
              borderWidth: 1.5,
              borderColor: `${colors.primary}40`,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: `${colors.primary}20`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.primary }}>
                #{rankingData?.my_position ?? mine.position}
              </Text>
            </View>
            <Avatar url={mine.avatar_url} name={mine.user_name} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>Sua posição</Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                {formatNumber(mine.score)} pts · {secondsToTimer(mine.time_seconds)}
              </Text>
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primary }}>
              {formatPercent(mine.percentage)}
            </Text>
          </View>
        )}

        {/* Podium */}
        {podium.length > 0 && (
          <View style={{ gap: 8 }}>
            {podium.map((r) => (
              <View
                key={r.user_id}
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: medalColor(r.position),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Medal size={20} color="#fff" />
                </View>
                <Avatar url={r.avatar_url} name={r.user_name} size={38} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}
                    numberOfLines={1}
                  >
                    {r.user_name}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                    {formatNumber(r.score)} pts · {secondsToTimer(r.time_seconds)}
                  </Text>
                </View>
                <Text style={{ fontSize: 16, fontWeight: '800', color: colors.primary }}>
                  {formatPercent(r.percentage)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Rest of list */}
        {rest.length > 0 && (
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              overflow: 'hidden',
            }}
          >
            {rest.map((r, idx) => (
              <View
                key={r.user_id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                  borderBottomWidth: idx < rest.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  backgroundColor: r.is_me ? `${colors.primary}08` : 'transparent',
                }}
              >
                <Text
                  style={{ width: 28, fontSize: 13, fontWeight: '600', color: colors.mutedForeground }}
                >
                  #{r.position}
                </Text>
                <Avatar url={r.avatar_url} name={r.user_name} size={30} />
                <Text
                  style={{ flex: 1, color: r.is_me ? colors.primary : colors.foreground, fontWeight: r.is_me ? '700' : '400' }}
                  numberOfLines={1}
                >
                  {r.user_name}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>
                  {formatPercent(r.percentage)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {list.length === 0 && (
          <EmptyState
            icon={<Trophy size={48} color={colors.mutedForeground} />}
            title="Ninguém participou ainda"
            description="Seja o primeiro a participar deste simulado!"
          />
        )}
      </ScrollView>
    </View>
  );
}
