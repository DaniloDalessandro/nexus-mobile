import { useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Trophy, Info, BarChart2, Brain, ChevronRight, BookMarked } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MyQuiz } from '@/types/quiz';
import { GeneratePlanSheet } from '@/components/studyPlan/GeneratePlanSheet';

interface Props {
  quiz: MyQuiz | null;
  visible: boolean;
  onClose: () => void;
  onMutate?: () => void;
}

interface ActionItem {
  label: string;
  desc: string;
  Icon: React.ElementType;
  color: string;
  badgeBg: string;
  onPress: () => void;
}

export function QuizActionsSheet({ quiz, visible, onClose }: Props) {
  const { colors, isDark } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [planSheetOpen, setPlanSheetOpen] = useState(false);

  if (!quiz) return null;

  const go = (path: string) => {
    onClose();
    setTimeout(() => router.push(path as any), 150);
  };

  const actions: ActionItem[] = [
    {
      label: 'Ranking',
      desc: 'Classificação dos participantes',
      Icon: Trophy,
      color: '#b45309',
      badgeBg: 'rgba(245,158,11,0.14)',
      onPress: () => go(`/simulados/${quiz.id}/ranking`),
    },
    {
      label: 'Informações gerais',
      desc: 'Regras, banca e período',
      Icon: Info,
      color: '#6b38f2',
      badgeBg: 'rgba(107,56,242,0.12)',
      onPress: () => go(`/simulados/${quiz.id}/informacoes`),
    },
    {
      label: 'Gráficos',
      desc: 'Desempenho por disciplina',
      Icon: BarChart2,
      color: '#0284c7',
      badgeBg: 'rgba(2,132,199,0.12)',
      onPress: () => go(
        quiz.my_last_participation
          ? `/simulados/${quiz.id}/gabarito/${quiz.my_last_participation.id}`
          : `/simulados/${quiz.id}/informacoes`
      ),
    },
    {
      label: 'Feedback da IA',
      desc: 'Análise e recomendações',
      Icon: Brain,
      color: '#db2777',
      badgeBg: 'rgba(219,39,119,0.12)',
      onPress: () => go(`/simulados/${quiz.id}/feedback`),
    },
    {
      label: 'Plano de Estudos',
      desc: 'Gerar ou ver plano personalizado',
      Icon: BookMarked,
      color: '#0891b2',
      badgeBg: 'rgba(8,145,178,0.12)',
      onPress: () => {
        onClose();
        setTimeout(() => setPlanSheetOpen(true), 200);
      },
    },
  ];

  return (
    <>
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* Sheet panel — stop propagation so tap inside doesn't close */}
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: Math.max(insets.bottom, 20) + 10,
              shadowColor: isDark ? '#000' : '#0f172a',
            },
          ]}
          onPress={() => {}}
        >
          {/* Drag handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Header */}
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            {'Opções'}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
            {quiz.title}
          </Text>

          {/* Actions */}
          <View style={styles.list}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                android_ripple={{ color: colors.muted }}
                style={({ pressed }) => [
                  styles.row,
                  pressed && { backgroundColor: colors.muted },
                ]}
              >
                {/* Icon badge */}
                <View style={[styles.badge, { backgroundColor: a.badgeBg }]}>
                  <a.Icon size={20} color={a.color} strokeWidth={2} />
                </View>

                {/* Text */}
                <View style={styles.textCol}>
                  <Text style={[styles.rowLabel, { color: colors.foreground }]}>{a.label}</Text>
                  <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>{a.desc}</Text>
                </View>

                {/* Chevron */}
                <ChevronRight size={18} color={colors.mutedForeground} strokeWidth={2} />
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>

    <GeneratePlanSheet
      visible={planSheetOpen}
      onClose={() => setPlanSheetOpen(false)}
      quizId={quiz.id}
      quizTitle={quiz.title}
      quizCargo={quiz.cargo}
      quizOrgao={quiz.orgao}
      quizDisciplineNames={quiz.disciplines?.map((d) => d.discipline_name)}
      quizBancaName={quiz.banca_name ?? undefined}
      quizBancaSigla={quiz.banca_sigla ?? undefined}
      quizNatureName={quiz.nature_name ?? undefined}
    />
  </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 10,
    paddingHorizontal: 20,
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
    marginBottom: 14,
  },
  list: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 13,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowDesc: {
    fontSize: 12,
    marginTop: 1,
  },
});
