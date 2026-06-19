import { View, Text, Pressable } from 'react-native';
import { MoreVertical, Clock, Trophy, Calendar } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate } from '@/utils/date';
import { formatPercent } from '@/utils/format';
import { MyQuiz } from '@/types/quiz';
import { cn } from '@/utils/cn';
import React from 'react';

interface QuizCardProps {
  quiz: MyQuiz;
  compact?: boolean;
  onPress?: () => void;
  onMenuPress?: () => void;
}

export function QuizCard({ quiz, compact, onPress, onMenuPress }: QuizCardProps) {
  const { colors } = useColorScheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`Abrir simulado ${quiz.title}`}
    >
      <Card
        className={cn('gap-2', !compact && 'min-h-[140px]')}
        style={
          quiz.nature_color
            ? { borderLeftWidth: 4, borderLeftColor: quiz.nature_color }
            : undefined
        }
      >
        <View className="flex-row items-start justify-between gap-2">
          <Text className="text-base font-semibold text-foreground flex-1" numberOfLines={2}>
            {quiz.title}
          </Text>
          {quiz.nature_name && (
            <Badge
              variant="outline"
              className="self-start"
            >
              {quiz.nature_name}
            </Badge>
          )}
          {onMenuPress && (
            <Pressable
              onPress={onMenuPress}
              accessibilityRole="button"
              accessibilityLabel="Mais opções"
              className="p-2"
            >
              <MoreVertical size={18} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        {!compact && (
          <>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              {quiz.cargo}
              {quiz.orgao ? ` · ${quiz.orgao}` : ''}
            </Text>

            {quiz.disciplines.length > 0 && (
              <View className="flex-row flex-wrap gap-1">
                {quiz.disciplines.slice(0, 3).map((d) => (
                  <View
                    key={d.discipline_id}
                    className="px-2 py-0.5 rounded-md bg-muted"
                  >
                    <Text className="text-xs text-muted-foreground">
                      {d.discipline_name} ({d.question_count})
                    </Text>
                  </View>
                ))}
                {quiz.disciplines.length > 3 && (
                  <Text className="text-xs text-muted-foreground self-center">
                    +{quiz.disciplines.length - 3}
                  </Text>
                )}
              </View>
            )}

            <View className="flex-row items-center gap-3 mt-1">
              <View className="flex-row items-center gap-1">
                <Calendar size={14} color={colors.mutedForeground} />
                <Text className="text-xs text-muted-foreground">
                  {quiz.is_indeterminate
                    ? 'Sem prazo'
                    : quiz.end_date
                    ? `Até ${formatDate(quiz.end_date)}`
                    : '—'}
                </Text>
              </View>
              {quiz.time_limit_minutes ? (
                <View className="flex-row items-center gap-1">
                  <Clock size={14} color={colors.mutedForeground} />
                  <Text className="text-xs text-muted-foreground">
                    {quiz.time_limit_minutes}min
                  </Text>
                </View>
              ) : null}
            </View>
          </>
        )}

        <View className="flex-row items-center justify-between mt-1">
          <Text className="text-xs text-muted-foreground">
            {quiz.question_count} questões
          </Text>
          {quiz.my_last_participation ? (
            <View className="flex-row items-center gap-1">
              <Trophy size={14} color={colors.warning} />
              <Text className="text-xs font-semibold text-primary">
                {formatPercent(quiz.my_last_participation.percentage)}
              </Text>
            </View>
          ) : (
            <Text className="text-xs text-muted-foreground">
              {quiz.my_attempts_used}/
              {quiz.allowed_attempts === null ? '∞' : quiz.allowed_attempts} tentativas
            </Text>
          )}
        </View>
      </Card>
    </Pressable>
  );
}
