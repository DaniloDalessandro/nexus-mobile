import { View, Text, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Medal, Trophy } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { RankingSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuth } from '@/hooks/useAuth';
import { formatPercent, formatNumber } from '@/utils/format';
import { secondsToTimer } from '@/utils/date';
import { RankingEntry } from '@/types/quiz';

export default function RankingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const { user } = useAuth();

  const { data: ranking, isLoading, error } = useQuery({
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

  const list: RankingEntry[] = ranking ?? [];
  const mine = list.find((r) => r.user_id === user?.id);
  const podium = list.slice(0, 3);
  const rest = list.slice(3);

  const medalColor = (position: number) =>
    position === 1 ? '#FFD700' : position === 2 ? '#C0C0C0' : '#CD7F32';

  return (
    <View className="flex-1 bg-background">
      <Header title="Ranking" />
      <ScrollView contentContainerClassName="px-4 py-4 gap-3">
        {mine && (
          <Card className="bg-primary/10 border-primary">
            <Text className="text-xs text-primary font-semibold mb-1">
              Sua posição
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-primary">#{mine.position}</Text>
              <View className="items-end">
                <Text className="text-base font-semibold text-foreground">
                  {formatPercent(mine.percentage)}
                </Text>
                <Text className="text-xs text-muted-foreground">
                  {formatNumber(mine.score)} pts · {secondsToTimer(mine.duration_seconds)}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {podium.length > 0 && (
          <View className="gap-2">
            {podium.map((r) => (
              <Card
                key={r.user_id}
                className="flex-row items-center gap-3"
                accessibilityRole="text"
                accessibilityLabel={`Posição ${r.position}: ${r.user_name}, ${formatPercent(r.percentage)}`}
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
                  <Medal size={22} color="#fff" />
                </View>
                <Avatar url={r.avatar_url} name={r.user_name} size={40} />
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {r.user_name}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {formatNumber(r.score)} pts · {secondsToTimer(r.duration_seconds)}
                  </Text>
                </View>
                <Text className="text-lg font-bold text-primary">
                  {formatPercent(r.percentage)}
                </Text>
              </Card>
            ))}
          </View>
        )}

        {rest.map((r) => (
          <Card
            key={r.user_id}
            className="flex-row items-center gap-3"
            accessibilityRole="text"
            accessibilityLabel={`Posição ${r.position}: ${r.user_name}, ${formatPercent(r.percentage)}`}
          >
            <Text className="w-8 text-base font-semibold text-muted-foreground">
              #{r.position}
            </Text>
            <Avatar url={r.avatar_url} name={r.user_name} size={32} />
            <Text className="flex-1 text-foreground">{r.user_name}</Text>
            <Text className="text-sm font-semibold text-primary">
              {formatPercent(r.percentage)}
            </Text>
          </Card>
        ))}

        {list.length === 0 && (
          <EmptyState
            icon={<Trophy size={48} color={colors.mutedForeground} />}
            title="Ninguém participou ainda"
          />
        )}
      </ScrollView>
    </View>
  );
}
