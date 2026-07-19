import React, { useState } from 'react';
import { Modal, View, Text, Pressable, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Trophy, Info, BarChart2, Brain, Mail, ChevronRight, ClipboardList, BookOpen } from 'lucide-react-native';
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
  const queryClient = useQueryClient();
  const [genSheetOpen, setGenSheetOpen] = useState(false);

  if (!quiz) return null;

  const go = (path: string) => {
    onClose();
    setTimeout(() => router.push(path as any), 150);
  };

  const openGeneratePlan = () => {
    setGenSheetOpen(true);
  };

  const closeGeneratePlan = () => {
    setGenSheetOpen(false);
    onClose();
  };

  const actions: ActionItem[] = [
    {
      label: 'Gerar plano de estudos',
      desc: 'Cria um plano a partir deste simulado com IA',
      Icon: BookOpen,
      color: 'hsl(124, 60%, 35%)',
      badgeBg: 'hsl(124, 60%, 45%, 0.14)',
      onPress: openGeneratePlan,
    },
    {
      label: 'Ranking',
      desc: 'Classificação dos participantes',
      Icon: Trophy,
      color: 'hsl(38, 92%, 42%)',
      badgeBg: 'hsl(38, 92%, 50%, 0.14)',
      onPress: () => go(`/simulados/${quiz.id}/ranking`),
    },
    {
      label: 'Informações gerais',
      desc: 'Regras, banca e período',
      Icon: Info,
      color: 'hsl(260, 100%, 60%)',
      badgeBg: 'hsl(260, 100%, 60%, 0.12)',
      onPress: () => go(`/simulados/${quiz.id}/informacoes`),
    },
    ...(quiz.my_last_participation ? [{
      label: 'Gabarito',
      desc: 'Ver respostas e correção',
      Icon: ClipboardList,
      color: 'hsl(152, 60%, 38%)',
      badgeBg: 'hsl(152, 60%, 38%, 0.12)',
      onPress: () => go(`/simulados/${quiz.id}/gabarito/${quiz.my_last_participation!.id}`),
    }] : []),
    {
      label: 'Gráficos',
      desc: 'Desempenho por disciplina',
      Icon: BarChart2,
      color: 'hsl(200, 90%, 45%)',
      badgeBg: 'hsl(200, 90%, 45%, 0.12)',
      onPress: () => go(
        quiz.my_last_participation
          ? `/simulados/${quiz.id}/gabarito/${quiz.my_last_participation.id}`
          : `/simulados/${quiz.id}/informacoes`
      ),
    },
    {
      label: 'Feedback com IA',
      desc: 'Análise e recomendações',
      Icon: Brain,
      color: 'hsl(320, 90%, 55%)',
      badgeBg: 'hsl(320, 90%, 58%, 0.12)',
      onPress: () => go(`/simulados/${quiz.id}/feedback`),
    },
    {
      label: 'Convites',
      desc: 'Convidar participantes',
      Icon: Mail,
      color: 'hsl(260, 100%, 60%)',
      badgeBg: 'hsl(260, 100%, 60%, 0.10)',
      onPress: () => go(`/simulados/${quiz.id}/convites`),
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
              <TouchableOpacity
                key={a.label}
                onPress={a.onPress}
                activeOpacity={0.75}
              >
                <View style={styles.row}>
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
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>

    {/* Sheet de gerar plano de estudos a partir deste simulado */}
    <GeneratePlanSheet
      visible={genSheetOpen}
      onClose={closeGeneratePlan}
      quizId={quiz.id}
      quizTitle={quiz.title}
      quizCargo={quiz.cargo}
      quizOrgao={quiz.orgao}
      quizDisciplineNames={quiz.disciplines?.map((d) => d.discipline_name).filter(Boolean)}
      quizBancaName={quiz.banca_name ?? undefined}
      quizBancaSigla={quiz.banca_sigla ?? undefined}
      quizNatureName={quiz.nature_name ?? undefined}
      onPlanCreated={() => {
        queryClient?.invalidateQueries?.({ queryKey: ['study-plans'] });
      }}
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
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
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
