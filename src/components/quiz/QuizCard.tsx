import { View, Text, Pressable } from 'react-native';
import { MoreVertical, Clock, Calendar, BookOpen, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate } from '@/utils/date';
import { formatPercent } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import React from 'react';

// gradient-brand: 135deg purple → magenta → pink
const GRAD_BRAND = ['#7b52f5', '#c825d0', '#e83890'] as const;

interface QuizCardProps {
  quiz: MyQuiz;
  compact?: boolean;
  onPress?: () => void;
  onMenuPress?: () => void;
  action?: React.ReactNode;
}

export function QuizCard({ quiz, compact, onPress, onMenuPress, action }: QuizCardProps) {
  const { colors } = useColorScheme();
  const accentColor = quiz.nature_color ?? colors.primary;
  const pct = quiz.my_last_participation?.percentage ?? null;
  const scoreColor =
    pct === null ? null
    : pct >= 70 ? colors.success
    : pct >= 50 ? colors.warning
    : colors.destructive;

  const isActive = !!quiz.my_last_participation;
  const ctaLabel = pct !== null ? 'Continuar' : quiz.my_attempts_used > 0 ? 'Refazer' : 'Começar';
  const showStartBtn = !action;

  return (
    <View style={{
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      overflow: 'hidden',
      shadowColor: 'hsl(280, 60%, 40%)',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 3,
      position: 'relative',
    }}>
      {/* Active left border indicator */}
      {isActive && (
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, zIndex: 1 }}>
          <LinearGradient
            colors={GRAD_BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ flex: 1 }}
          />
        </View>
      )}

      <Pressable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={`Abrir simulado ${quiz.title}`}
        style={({ pressed }) => ({
          opacity: pressed ? 0.88 : 1,
          paddingLeft: isActive ? 15 : 0,
        })}
      >
        <View style={{ padding: 15 }}>
          {/* Header: badges + menu */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 }}>
              {quiz.nature_name && (
                <View style={{
                  backgroundColor: 'hsl(240, 60%, 95%)',
                  paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99,
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}>
                    {quiz.nature_name}
                  </Text>
                </View>
              )}
              {quiz.banca_sigla && (
                <View style={{
                  backgroundColor: `${colors.primary}18`,
                  paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99,
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: colors.primary }}>
                    {quiz.banca_sigla}
                  </Text>
                </View>
              )}
              {quiz.origin === 'mine' && (
                <View style={{
                  paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99,
                  backgroundColor: 'rgba(22,163,74,0.12)',
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#16a34a' }}>Meu</Text>
                </View>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <View style={{
                backgroundColor: 'hsl(240, 20%, 96%)',
                paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99,
              }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: colors.mutedForeground }}>
                  {quiz.question_count}Q
                </Text>
              </View>
              {onMenuPress && (
                <Pressable
                  onPress={onMenuPress}
                  accessibilityRole="button"
                  accessibilityLabel="Mais opções"
                  style={({ pressed }) => ({
                    width: 28, height: 28, borderRadius: 8,
                    backgroundColor: pressed ? 'hsl(240, 20%, 94%)' : 'transparent',
                    alignItems: 'center', justifyContent: 'center',
                  })}
                  hitSlop={8}
                >
                  <MoreVertical size={16} color={colors.mutedForeground} />
                </Pressable>
              )}
            </View>
          </View>

          {/* Title */}
          <Text
            style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, lineHeight: 19, marginBottom: 0 }}
            numberOfLines={2}
          >
            {quiz.title}
          </Text>

          {/* Cargo */}
          {!!quiz.cargo && !compact && (
            <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }} numberOfLines={1}>
              {quiz.cargo}{quiz.orgao ? ` · ${quiz.orgao}` : ''}
            </Text>
          )}

          {/* Discipline tags */}
          {!compact && (quiz.disciplines ?? []).length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
              {(quiz.disciplines ?? []).slice(0, 3).map((d) => (
                <View
                  key={d.discipline_id}
                  style={{
                    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
                    backgroundColor: `${colors.primary}0D`,
                    borderWidth: 1, borderColor: `${colors.primary}25`,
                  }}
                >
                  <Text style={{ fontSize: 11, color: colors.mutedForeground, fontWeight: '500' }}>
                    {d.discipline_name} ({d.question_count})
                  </Text>
                </View>
              ))}
              {(quiz.disciplines ?? []).length > 3 && (
                <Text style={{ fontSize: 11, color: colors.mutedForeground, alignSelf: 'center', fontWeight: '600' }}>
                  +{(quiz.disciplines ?? []).length - 3}
                </Text>
              )}
            </View>
          )}

          {/* Meta row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
              {scoreColor && pct !== null ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <TrendingUp size={12} color={scoreColor} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: scoreColor }}>
                    {formatPercent(pct)}
                  </Text>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} color={colors.mutedForeground} />
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }} numberOfLines={1}>
                    {quiz.is_indeterminate ? 'Sem prazo' : quiz.end_date ? `Até ${formatDate(quiz.end_date)}` : '—'}
                  </Text>
                </View>
              )}
            </View>

            {action ? action : showStartBtn ? (
              <Pressable
                onPress={onPress}
                accessibilityRole="button"
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <LinearGradient
                  colors={GRAD_BRAND}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    height: 36,
                    paddingHorizontal: 16,
                    borderRadius: 11,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{ctaLabel}</Text>
                </LinearGradient>
              </Pressable>
            ) : null}
          </View>
        </View>
      </Pressable>
    </View>
  );
}
