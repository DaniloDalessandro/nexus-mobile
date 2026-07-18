import { View, Text, Pressable } from 'react-native';
import { MoreVertical, Clock, Calendar, TrendingUp, Play, Briefcase, RotateCw } from 'lucide-react-native';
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
  onParticipate?: () => void;
  onMenuPress?: () => void;
  action?: React.ReactNode;
}

export function QuizCard({ quiz, compact, onPress, onParticipate, onMenuPress, action }: QuizCardProps) {
  const { colors } = useColorScheme();
  const accentColor = quiz.nature_color ?? colors.primary;
  const pct = quiz.my_last_participation?.percentage ?? null;
  const scoreColor =
    pct === null ? null
    : pct >= 70 ? colors.success
    : pct >= 50 ? colors.warning
    : colors.destructive;

  const ctaLabel = pct !== null ? 'Continuar' : 'Participar';
  const showStartBtn = !action;
  const isIncorporated = quiz.origin === 'incorporated';

  // Remaining attempts
  const remainingAttempts =
    quiz.allowed_attempts !== null && quiz.allowed_attempts > 0
      ? quiz.allowed_attempts - quiz.my_attempts_used
      : null;

  // Info pills — only when not compact
  const showInfoPills = !compact;

  const InfoPill = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: colors.muted,
      }}
    >
      <Icon size={11} color={colors.mutedForeground} />
      <Text style={{ fontSize: 10, color: colors.mutedForeground, fontWeight: '600' }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );

  return (
    <View style={{
      borderRadius: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      shadowColor: 'hsl(280, 60%, 40%)',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 3,
      position: 'relative',
    }}>
      {/* Left accent border — only for incorporated quizzes */}
      {isIncorporated && (
        <LinearGradient
          colors={GRAD_BRAND}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            zIndex: 1,
          }}
        />
      )}

      <Pressable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={`Abrir simulado ${quiz.title}`}
        style={({ pressed }) => ({
          opacity: pressed ? 0.88 : 1,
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
            style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, lineHeight: 19 }}
            numberOfLines={2}
          >
            {quiz.title}
          </Text>

          {/* Cargo */}
          {!compact && !!quiz.cargo && (
            <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }} numberOfLines={1}>
              {quiz.cargo}{quiz.orgao ? ` · ${quiz.orgao}` : ''}
            </Text>
          )}

          {/* Info pills row — Início, Término, Cargo, Tentativas */}
          {showInfoPills && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 }}>
              <InfoPill
                icon={Calendar}
                label="Início"
                value={quiz.start_date ? formatDate(quiz.start_date) : '—'}
              />
              <InfoPill
                icon={Calendar}
                label="Término"
                value={quiz.is_indeterminate ? 'Indeterminado' : quiz.end_date ? formatDate(quiz.end_date) : '—'}
              />
              {!!quiz.cargo && (
                <InfoPill
                  icon={Briefcase}
                  label="Cargo"
                  value={quiz.cargo}
                />
              )}
              <InfoPill
                icon={RotateCw}
                label="Tentativas"
                value={quiz.allowed_attempts === null ? '∞' : `${quiz.allowed_attempts}`}
              />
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
              ) : remainingAttempts !== null ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Clock size={12} color={colors.warning} />
                  <Text style={{ fontSize: 12, color: colors.warning, fontWeight: '600' }} numberOfLines={1}>
                    {remainingAttempts} tentativa{remainingAttempts !== 1 ? 's' : ''} restante{remainingAttempts !== 1 ? 's' : ''}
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
                onPress={onParticipate ?? onPress}
                accessibilityRole="button"
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ translateY: pressed ? 1 : 0 }] })}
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
                  <Play size={13} color="#fff" fill="#fff" strokeWidth={0} />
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
