import { View, Text, ScrollView, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, ChevronLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar } from '@/components/ui/Avatar';
import { RankingSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatPercent, formatNumber } from '@/utils/format';
import { secondsToTimer } from '@/utils/date';
import { RankingEntry } from '@/types/quiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

const PODIUM_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const AVATAR_BG = ['#6b38f2', '#0891b2', '#d97706'];

export default function RankingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const { data: rankingData, isLoading, error } = useQuery({
    queryKey: ['ranking', id],
    queryFn: () => SimuladosAPI.ranking(id!),
    enabled: !!id,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()}
              style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={22} color="#fff" strokeWidth={2.5} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>Ranking</Text>
          </View>
        </LinearGradient>
        <RankingSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()}
              style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={22} color="#fff" strokeWidth={2.5} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>Ranking</Text>
          </View>
        </LinearGradient>
        <EmptyState title="Erro" description={(error as Error).message} actionLabel="Voltar" onAction={() => router.back()} />
      </View>
    );
  }

  const list: RankingEntry[] = rankingData?.ranking ?? [];
  const mine = list.find((r) => r.is_me);
  const myPosition = rankingData?.my_position;
  const podium = list.slice(0, 3);
  const rest = list.slice(3);

  // Reorder for display: 2nd, 1st, 3rd
  const podiumDisplay = podium.length >= 2 ? [podium[1], podium[0], podium[2]].filter(Boolean) : podium;
  const podiumHeights = [58, 82, 46];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 18,
          overflow: 'hidden', position: 'relative',
        }}
      >
        <View
          style={{ position: 'absolute', top: -30, right: -60, width: '70%', height: '200%', opacity: 0.4, backgroundColor: 'hsl(320, 90%, 62%)', borderRadius: 999, transform: [{ scaleX: 2 }, { scaleY: 1.2 }] }}
          pointerEvents="none"
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.8 : 1, flexShrink: 0,
            })}
          >
            <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            {rankingData?.quiz?.title && (
              <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 11 }} numberOfLines={1}>
                {rankingData.quiz.title}
              </Text>
            )}
            <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800', letterSpacing: -0.01 }}>Ranking</Text>
          </View>
          <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
            <Trophy size={20} color="#fff" strokeWidth={2} />
          </View>
        </View>
      </LinearGradient>

      {/* Stats bar */}
      {rankingData?.quiz && (
        <View style={{
          flexDirection: 'row', gap: 16,
          paddingHorizontal: 18, paddingVertical: 10,
          backgroundColor: colors.card,
          borderBottomWidth: 1, borderBottomColor: colors.border,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Users size={14} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {formatNumber(rankingData.quiz.total_participants ?? 0)} participantes
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Trophy size={14} color={colors.mutedForeground} />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {formatNumber(rankingData.quiz.completed_count ?? 0)} finalizados
            </Text>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14 }}>
        {/* My position card */}
        {mine && (
          <View style={{
            backgroundColor: `${colors.primary}12`,
            borderRadius: 16, padding: 14,
            borderWidth: 1.5, borderColor: `${colors.primary}55`,
            flexDirection: 'row', alignItems: 'center', gap: 12,
          }}>
            <View style={{
              width: 44, height: 44, borderRadius: 22,
              backgroundColor: `${colors.primary}20`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: colors.primary, fontVariant: ['tabular-nums'] }}>
                #{myPosition ?? mine.position}
              </Text>
            </View>
            <LinearGradient
              colors={GRAD_BRAND}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}
            >
              <Avatar url={mine.avatar_url} name={mine.user_name} size={40} />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>Sua posição</Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Tempo {secondsToTimer(mine.time_seconds)}</Text>
            </View>
            <Text style={{ fontSize: 19, fontWeight: '800', color: colors.primary }}>
              {formatNumber(mine.score)} pts
            </Text>
          </View>
        )}

        {/* Podium hero */}
        {podium.length >= 2 && (
          <LinearGradient
            colors={['hsl(240, 44%, 20%)', 'hsl(256, 42%, 28%)']}
            start={{ x: 0.16, y: 1 }}
            end={{ x: 0.84, y: 0 }}
            style={{
              borderRadius: 20, paddingTop: 18, paddingHorizontal: 14, paddingBottom: 0,
              overflow: 'hidden',
              shadowColor: 'hsl(245, 60%, 25%)',
              shadowOffset: { width: 0, height: 14 },
              shadowOpacity: 0.5, shadowRadius: 30, elevation: 8,
            }}
          >
            {/* Golden radial top */}
            <View
              style={{
                position: 'absolute', top: -40, left: -30,
                width: 120, height: 120,
                backgroundColor: 'rgba(255,215,0,0.25)',
                borderRadius: 60,
              }}
              pointerEvents="none"
            />
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 }}>
              {/* 2nd place */}
              {podium[1] && (
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ borderWidth: 2.5, borderColor: '#C0C0C0', borderRadius: 26 }}><Avatar url={podium[1].avatar_url} name={podium[1].user_name} size={52} /></View>
                  <Text style={{ marginTop: 8, fontSize: 12, fontWeight: '700', color: '#fff', textAlign: 'center' }} numberOfLines={1}>
                    {podium[1].user_name}
                  </Text>
                  <Text style={{ marginBottom: 8, fontSize: 14, fontWeight: '900', color: '#fff' }}>
                    {formatNumber(podium[1].score)} pts
                  </Text>
                  <View style={{ width: '100%', height: 58, borderRadius: 12, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 24, fontWeight: '900', color: 'rgba(255,255,255,0.9)' }}>2</Text>
                  </View>
                </View>
              )}
              {/* 1st place */}
              {podium[0] && (
                <View style={{ flex: 1.15, alignItems: 'center' }}>
                  <Text style={{ fontSize: 22, marginBottom: 2 }}>👑</Text>
                  <View style={{ borderWidth: 3, borderColor: '#FFD700', borderRadius: 32 }}><Avatar url={podium[0].avatar_url} name={podium[0].user_name} size={64} /></View>
                  <Text style={{ marginTop: 8, fontSize: 13, fontWeight: '800', color: '#fff', textAlign: 'center' }} numberOfLines={1}>
                    {podium[0].user_name}
                  </Text>
                  <Text style={{ marginBottom: 8, fontSize: 16, fontWeight: '900', color: '#fff' }}>
                    {formatNumber(podium[0].score)} pts
                  </Text>
                  <View style={{ width: '100%', height: 82, borderRadius: 12, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, backgroundColor: 'rgba(255,255,255,0.28)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 28, fontWeight: '900', color: 'rgba(255,255,255,0.9)' }}>1</Text>
                  </View>
                </View>
              )}
              {/* 3rd place */}
              {podium[2] && (
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ borderWidth: 2.5, borderColor: '#CD7F32', borderRadius: 24 }}><Avatar url={podium[2].avatar_url} name={podium[2].user_name} size={48} /></View>
                  <Text style={{ marginTop: 8, fontSize: 11, fontWeight: '700', color: '#fff', textAlign: 'center' }} numberOfLines={1}>
                    {podium[2].user_name}
                  </Text>
                  <Text style={{ marginBottom: 8, fontSize: 13, fontWeight: '900', color: '#fff' }}>
                    {formatNumber(podium[2].score)} pts
                  </Text>
                  <View style={{ width: '100%', height: 46, borderRadius: 12, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 20, fontWeight: '900', color: 'rgba(255,255,255,0.9)' }}>3</Text>
                  </View>
                </View>
              )}
            </View>
          </LinearGradient>
        )}

        {/* Rest of list */}
        {rest.length > 0 && (
          <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
            {rest.map((r, idx) => (
              <View
                key={r.user_id}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 10,
                  paddingHorizontal: 14, paddingVertical: 11,
                  borderBottomWidth: idx < rest.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  backgroundColor: r.is_me ? `${colors.primary}08` : 'transparent',
                }}
              >
                <Text style={{ width: 32, fontSize: 13, fontWeight: '600', color: colors.mutedForeground, fontVariant: ['tabular-nums'] }}>
                  #{r.position}
                </Text>
                <Avatar url={r.avatar_url} name={r.user_name} size={32} />
                <Text style={{ flex: 1, color: r.is_me ? colors.primary : colors.foreground, fontWeight: r.is_me ? '700' : '400', fontSize: 14 }} numberOfLines={1}>
                  {r.user_name}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>
                  {formatNumber(r.score)} pts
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
