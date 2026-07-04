import { View, Text, Pressable } from 'react-native';
import { MoreVertical, Clock, Calendar, BookOpen, TrendingUp, Plus } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate } from '@/utils/date';
import { formatPercent } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import React from 'react';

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

  const showStartBtn = !action && pct === null;

  return (
    <View style={{
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: `${accentColor}66`,
      shadowColor: accentColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 8,
      elevation: 4,
      backgroundColor: colors.card,
    }}>
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`Abrir simulado ${quiz.title}`}
      style={({ pressed }) => ({
        borderRadius: 12,
        overflow: 'hidden',
        opacity: pressed ? 0.88 : 1,
      })}
    >
      <View style={{ padding: 14 }}>
          {/* Header: nature + banca + menu */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
              {quiz.nature_name && (
                <>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accentColor }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: accentColor, letterSpacing: 0.3 }} numberOfLines={1}>
                    {quiz.nature_name}
                  </Text>
                </>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {quiz.banca_sigla && (
                <View style={{
                  backgroundColor: `${colors.mutedForeground}18`,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 6,
                }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: colors.mutedForeground }}>
                    {quiz.banca_sigla}
                  </Text>
                </View>
              )}
              {onMenuPress && (
                <Pressable
                  onPress={onMenuPress}
                  accessibilityRole="button"
                  accessibilityLabel="Mais opções"
                  style={({ pressed }) => ({
                    padding: 4,
                    borderRadius: 8,
                    backgroundColor: pressed ? `${colors.mutedForeground}15` : 'transparent',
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
            style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, lineHeight: 21, marginBottom: 4 }}
            numberOfLines={2}
          >
            {quiz.title}
          </Text>

          {/* Cargo */}
          {!!quiz.cargo && (
            <Text style={{ fontSize: 13, color: colors.mutedForeground, marginBottom: 8 }} numberOfLines={1}>
              {quiz.cargo}{quiz.orgao ? ` · ${quiz.orgao}` : ''}
            </Text>
          )}

          {/* Discipline tags */}
          {!compact && (quiz.disciplines ?? []).length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
              {(quiz.disciplines ?? []).slice(0, 3).map((d) => (
                <View
                  key={d.discipline_id}
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 6,
                    backgroundColor: `${colors.primary}0D`,
                    borderWidth: 1,
                    borderColor: `${colors.primary}25`,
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

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />

          {/* Meta row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <BookOpen size={12} color={colors.mutedForeground} />
                <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }}>
                  {quiz.question_count} q
                </Text>
              </View>
              {!!quiz.time_limit_minutes && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Clock size={12} color={colors.mutedForeground} />
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }}>
                    {quiz.time_limit_minutes}min
                  </Text>
                </View>
              )}
              {!compact && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} color={colors.mutedForeground} />
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: '500' }} numberOfLines={1}>
                    {quiz.is_indeterminate ? 'Sem prazo' : quiz.end_date ? formatDate(quiz.end_date) : '—'}
                  </Text>
                </View>
              )}
            </View>

            {/* Score badge ou action inline */}
            {action ? (
              action
            ) : pct !== null && scoreColor ? (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 4,
                backgroundColor: `${scoreColor}18`,
                paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
              }}>
                <TrendingUp size={12} color={scoreColor} />
                <Text style={{ fontSize: 13, fontWeight: '800', color: scoreColor }}>
                  {formatPercent(pct)}
                </Text>
              </View>
            ) : null}
          </View>
      </View>

      {/* Botão Começar com borderRadius próprio */}
      {showStartBtn && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
          <View style={{
            backgroundColor: accentColor,
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: 'white', letterSpacing: 0.3 }}>
              {quiz.my_attempts_used > 0 ? 'Refazer' : 'Começar'}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
    </View>
  );
}
