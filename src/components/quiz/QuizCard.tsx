import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MoreVertical, Play, Globe, Lock, BookOpen, BookmarkCheck } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate } from '@/utils/date';
import { MyQuiz } from '@/types/quiz';

const GRAD_BRAND = ['hsl(260,100%,65%)', 'hsl(280,100%,55%)', 'hsl(320,100%,60%)'] as const;

function isQuizActive(quiz: MyQuiz) {
  if (!quiz.is_active) return false;
  const now = Date.now();
  const s = quiz.start_date ? new Date(quiz.start_date).getTime() : null;
  const e = quiz.end_date ? new Date(quiz.end_date).getTime() : null;
  if (s && now < s) return false;
  if (e && now > e) return false;
  return true;
}

function cleanTitle(title: string) {
  return title
    .replace(/\s*[-–—]?\s*Edital\b.*?[\d]+\/[\d]+.*/i, '')
    .replace(/\s*[-–—]+\s*$/, '')
    .trim();
}

interface QuizCardProps {
  quiz: MyQuiz;
  onPress?: () => void;
  onParticipate?: () => void;
  onMenuPress?: () => void;
  action?: React.ReactNode;
}

type Tab = 'info' | 'regras' | 'disciplinas';

// Pill helper
function Pill({
  bg,
  border,
  textColor,
  label,
  Icon,
}: {
  bg: string;
  border: string;
  textColor: string;
  label: string;
  Icon?: React.ElementType;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 99,
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      {Icon && <Icon size={10} color={textColor} />}
      <Text style={{ fontSize: 10, fontWeight: '700', color: textColor }}>{label}</Text>
    </View>
  );
}

// Stat cell
function Stat({
  label,
  value,
  colors,
}: {
  label: string;
  value: string | React.ReactNode;
  colors: { mutedForeground: string; foreground: string };
}) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text
        style={{
          fontSize: 9,
          fontWeight: '600',
          color: colors.mutedForeground,
          textTransform: 'uppercase',
          letterSpacing: 0.6,
        }}
      >
        {label}
      </Text>
      {typeof value === 'string' ? (
        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.foreground }}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

export function QuizCard({ quiz, onPress, onParticipate, onMenuPress, action }: QuizCardProps) {
  const { colors, isDark } = useColorScheme();
  const [tab, setTab] = useState<Tab>('info');

  const active = isQuizActive(quiz);
  const published = quiz.status === 'published';
  const isOwner = quiz.origin === 'mine';
  const pct = quiz.my_last_participation?.percentage ?? null;
  const title = cleanTitle(quiz.title);

  // Accent bar
  const accentColors: [string, string] =
    active && published
      ? ['#4338ca', '#a855f7']
      : quiz.status === 'draft'
        ? ['#f59e0b', '#fbbf24']
        : [colors.border, colors.border];

  // Score color
  const scoreColor =
    pct === null ? null : pct >= 70 ? '#16a34a' : pct >= 50 ? '#ca8a04' : '#dc2626';

  // Tab label
  const disciplines = quiz.disciplines ?? [];

  const TAB_LABELS: Record<Tab, string> = {
    info: 'Informações',
    regras: 'Regras',
    disciplinas: `Disciplinas${disciplines.length > 0 ? ` · ${disciplines.length}` : ''}`,
  };

  const terminoText = quiz.is_indeterminate
    ? '∞ Sem prazo'
    : quiz.end_date
      ? formatDate(quiz.end_date)
      : '—';
  const terminoColor =
    !quiz.is_indeterminate && !active && published
      ? '#dc2626'
      : quiz.is_indeterminate
        ? '#2563eb'
        : colors.foreground;

  return (
    <View
      style={{
        borderRadius: 16,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      }}
    >
      {/* ── Accent bar ── */}
      <LinearGradient
        colors={accentColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ height: 4 }}
      />

      {/* ── Header: title + cargo | status + menu ── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 8,
          paddingHorizontal: 14,
          paddingTop: 12,
          paddingBottom: 10,
        }}
      >
        {/* Title + cargo — tappable for navigation */}
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.8}
          style={{ flex: 1, minWidth: 0, gap: 2 }}
        >
          <Text
            style={{ fontSize: 13, fontWeight: '700', color: colors.foreground, lineHeight: 18 }}
            numberOfLines={2}
          >
            {title}
          </Text>
          {!!quiz.cargo && (
            <Text style={{ fontSize: 11, color: colors.mutedForeground }} numberOfLines={1}>
              {quiz.cargo}
            </Text>
          )}
        </TouchableOpacity>

        {/* Status pill + menu */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            flexShrink: 0,
            marginTop: -2,
          }}
        >
          {quiz.status === 'draft' && (
            <View
              style={{
                paddingHorizontal: 7,
                paddingVertical: 3,
                borderRadius: 99,
                backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#fef3c7',
                borderWidth: 1,
                borderColor: isDark ? 'rgba(245,158,11,0.3)' : '#fde68a',
              }}
            >
              <Text
                style={{ fontSize: 9, fontWeight: '700', color: isDark ? '#fbbf24' : '#b45309' }}
              >
                Rascunho
              </Text>
            </View>
          )}
          {published && !active && (
            <View
              style={{
                paddingHorizontal: 7,
                paddingVertical: 3,
                borderRadius: 99,
                backgroundColor: colors.muted,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={{ fontSize: 9, fontWeight: '700', color: colors.mutedForeground }}>
                Encerrado
              </Text>
            </View>
          )}
          {onMenuPress && (
            <TouchableOpacity
              onPress={onMenuPress}
              hitSlop={8}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MoreVertical size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Divider ── */}
      <View
        style={{ marginHorizontal: 14, height: 1, backgroundColor: colors.border, opacity: 0.4 }}
      />

      {/* ── Tabs ── */}
      <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
        {/* Switcher */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.muted,
            borderRadius: 8,
            padding: 2,
          }}
        >
          {(['info', 'regras', 'disciplinas'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              activeOpacity={0.75}
              style={{
                flex: 1,
                paddingVertical: 5,
                borderRadius: 6,
                alignItems: 'center',
                backgroundColor: tab === t ? colors.card : 'transparent',
                elevation: tab === t ? 1 : 0,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: tab === t ? 0.06 : 0,
                shadowRadius: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '600',
                  color: tab === t ? colors.foreground : colors.mutedForeground,
                }}
              >
                {TAB_LABELS[t]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content — fixed height so card doesn't jump */}
        <View style={{ height: 84, justifyContent: 'center' }}>
          {tab === 'info' && (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row' }}>
                <Stat colors={colors} label="Tipo" value={quiz.nature_name || '—'} />
                <Stat colors={colors} label="Questões" value={String(quiz.question_count)} />
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Stat
                  colors={colors}
                  label="Início"
                  value={quiz.start_date ? formatDate(quiz.start_date) : '—'}
                />
                <Stat
                  colors={colors}
                  label="Término"
                  value={
                    <Text style={{ fontSize: 12, fontWeight: '700', color: terminoColor }}>
                      {terminoText}
                    </Text>
                  }
                />
              </View>
            </View>
          )}

          {tab === 'regras' && (
            <View style={{ flexDirection: 'row' }}>
              <Stat colors={colors} label="Banca" value={quiz.banca_sigla || '—'} />
              <Stat
                colors={colors}
                label="Pontuação"
                value={quiz.scoring_mode === 'negative' ? 'Negativa' : 'Padrão'}
              />
              <Stat
                colors={colors}
                label="Tentativas"
                value={
                  quiz.allowed_attempts == null
                    ? '∞ Ilimit.'
                    : `${quiz.my_attempts_used}/${quiz.allowed_attempts}`
                }
              />
            </View>
          )}

          {tab === 'disciplinas' &&
            (disciplines.length === 0 ? (
              <Text style={{ fontSize: 11, color: colors.mutedForeground, textAlign: 'center' }}>
                Nenhuma disciplina cadastrada
              </Text>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                {disciplines.map((d) => (
                  <View
                    key={d.discipline_id}
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 99,
                      backgroundColor: colors.muted,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Text
                      style={{ fontSize: 10, fontWeight: '600', color: colors.mutedForeground }}
                    >
                      {d.discipline_name}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
        </View>
      </View>

      {/* ── Divider ── */}
      <View
        style={{ marginHorizontal: 14, height: 1, backgroundColor: colors.border, opacity: 0.4 }}
      />

      {/* ── Origin + Visibility + score badge ── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 6,
          paddingHorizontal: 14,
          paddingVertical: 9,
        }}
      >
        {isOwner ? (
          <Pill
            bg={isDark ? 'rgba(22,163,74,0.15)' : '#dcfce7'}
            border={isDark ? 'rgba(22,163,74,0.3)' : '#86efac'}
            textColor="#16a34a"
            label="Criador"
            Icon={BookOpen}
          />
        ) : (
          <Pill
            bg={isDark ? 'rgba(124,58,237,0.15)' : '#ede9fe'}
            border={isDark ? 'rgba(124,58,237,0.3)' : '#c4b5fd'}
            textColor="#7c3aed"
            label="Convidado"
            Icon={BookmarkCheck}
          />
        )}

        {quiz.visibility === 'public' ? (
          <Pill
            bg={isDark ? 'rgba(29,78,216,0.15)' : '#dbeafe'}
            border={isDark ? 'rgba(29,78,216,0.3)' : '#93c5fd'}
            textColor={isDark ? '#60a5fa' : '#1d4ed8'}
            label="Público"
            Icon={Globe}
          />
        ) : (
          <Pill
            bg={colors.muted}
            border={colors.border}
            textColor={colors.mutedForeground}
            label="Privado"
            Icon={Lock}
          />
        )}

        {/* Score badge — shown when user has participated */}
        {pct !== null && scoreColor && (
          <View style={{ marginLeft: 'auto' }}>
            <Pill
              bg={
                pct >= 70
                  ? isDark
                    ? 'rgba(22,163,74,0.15)'
                    : '#dcfce7'
                  : pct >= 50
                    ? isDark
                      ? 'rgba(202,138,4,0.15)'
                      : '#fef9c3'
                    : isDark
                      ? 'rgba(220,38,38,0.15)'
                      : '#fee2e2'
              }
              border={
                pct >= 70
                  ? isDark
                    ? 'rgba(22,163,74,0.3)'
                    : '#86efac'
                  : pct >= 50
                    ? isDark
                      ? 'rgba(202,138,4,0.3)'
                      : '#fde047'
                    : isDark
                      ? 'rgba(220,38,38,0.3)'
                      : '#fca5a5'
              }
              textColor={scoreColor}
              label={`${pct.toFixed(0)}%`}
            />
          </View>
        )}
      </View>

      {/* ── CTA Footer ── */}
      <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
        {action ?? (
          <TouchableOpacity
            onPress={active ? (onParticipate ?? onPress) : undefined}
            disabled={!active}
            activeOpacity={0.85}
            style={{ borderRadius: 10, overflow: 'hidden' }}
          >
            <LinearGradient
              colors={active ? GRAD_BRAND : ([colors.muted, colors.muted] as [string, string])}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 38,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Play
                size={13}
                color={active ? '#fff' : colors.mutedForeground}
                fill={active ? '#fff' : colors.mutedForeground}
                strokeWidth={0}
              />
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: active ? '#fff' : colors.mutedForeground,
                }}
              >
                {!active ? 'Encerrado' : pct !== null ? 'Continuar' : 'Participar'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
