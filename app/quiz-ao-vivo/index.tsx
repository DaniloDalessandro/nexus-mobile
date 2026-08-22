import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Modal,
  Pressable,
  Share,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  KeyRound,
  Zap,
  Users,
  Clock,
  ChevronRight,
  Trash2,
  MoreVertical,
  Info,
  Eye,
  Trophy,
  Pencil,
  Share2,
  X,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { LiveQuizCard, LiveQuizStatus } from '@/types/liveQuiz';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppDialog } from '@/components/ui/AppDialog';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { useState } from 'react';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

const STATUS_LABEL: Record<LiveQuizStatus, string> = {
  draft: 'Rascunho',
  waiting: 'Aguardando',
  active: 'Em andamento',
  finished: 'Finalizado',
  cancelled: 'Cancelado',
};

const STATUS_COLOR: Record<LiveQuizStatus, string> = {
  draft: '#94a3b8',
  waiting: '#f59e0b',
  active: '#22c55e',
  finished: '#6b38f2',
  cancelled: '#ef4444',
};

interface ActionItem {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  destructive?: boolean;
}

interface QuizActionsSheetProps {
  visible: boolean;
  quiz: LiveQuizCard | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onCancel: (id: string) => void;
}

function QuizActionsSheet({ visible, quiz, onClose, onDelete, onCancel }: QuizActionsSheetProps) {
  const { colors } = useColorScheme();
  if (!quiz) return null;

  const handleShare = async () => {
    onClose();
    try {
      await Share.share({
        message: quiz.join_code
          ? `Entre no meu Quiz ao Vivo "${quiz.name}"!\n\nPIN: ${quiz.join_code}\n\nAcesse pelo app Quizzical Brain Builder.`
          : `Confira o Quiz ao Vivo "${quiz.name}" no Quizzical Brain Builder!`,
      });
    } catch {}
  };

  const handleViewRoom = () => {
    onClose();
    router.push(`/quiz-ao-vivo/${quiz.id}/sala` as any);
  };

  const handleViewRanking = () => {
    onClose();
    router.push(`/quiz-ao-vivo/${quiz.id}/ranking` as any);
  };

  const handleEdit = () => {
    onClose();
    router.push(`/quiz-ao-vivo/${quiz.id}/editar` as any);
  };

  const handleInfo = () => {
    onClose();
    // Show info as alert for now — could navigate to a detail screen
    Alert.alert(
      quiz.name,
      `Status: ${STATUS_LABEL[quiz.status]}\nQuestões: ${quiz.question_count}\nParticipantes: ${quiz.participant_count}\nCriado em: ${new Date(quiz.created_at).toLocaleDateString('pt-BR')}`,
    );
  };

  const handleDelete = () => {
    onClose();
    if (quiz.status === 'active' || quiz.status === 'waiting') {
      Alert.alert(
        'Cancelar quiz?',
        'O quiz será encerrado para todos os participantes. Esta ação não pode ser desfeita.',
        [
          { text: 'Manter', style: 'cancel' },
          { text: 'Cancelar quiz', style: 'destructive', onPress: () => onCancel(quiz.id) },
        ],
      );
    } else {
      Alert.alert('Excluir quiz?', 'Esta ação não pode ser desfeita.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => onDelete(quiz.id) },
      ]);
    }
  };

  // Build action items matching the web menu
  const actions: ActionItem[] = [
    {
      label: 'Informações do quiz',
      icon: <Info size={16} color={colors.foreground} strokeWidth={2} />,
      onPress: handleInfo,
    },
  ];

  if (quiz.can_join && (quiz.status === 'waiting' || quiz.status === 'draft')) {
    actions.push({
      label: 'Ver Sala',
      icon: <Eye size={16} color={colors.foreground} strokeWidth={2} />,
      onPress: handleViewRoom,
    });
  }

  if (quiz.status === 'active' && quiz.can_join) {
    actions.push({
      label: 'Entrar',
      icon: <Zap size={16} color={colors.foreground} strokeWidth={2} />,
      onPress: handleViewRoom,
    });
  }

  if (quiz.status === 'finished') {
    actions.push({
      label: 'Ranking Final',
      icon: <Trophy size={16} color={colors.foreground} strokeWidth={2} />,
      onPress: handleViewRanking,
    });
  }

  if (quiz.can_edit && quiz.status === 'draft') {
    actions.push({
      label: 'Editar',
      icon: <Pencil size={16} color={colors.foreground} strokeWidth={2} />,
      onPress: handleEdit,
    });
  }

  actions.push({
    label: 'Compartilhar',
    icon: <Share2 size={16} color={colors.foreground} strokeWidth={2} />,
    onPress: handleShare,
  });

  // Creator can cancel/delete
  if (quiz.is_creator) {
    const isActive = quiz.status === 'active' || quiz.status === 'waiting';
    if (!isActive && quiz.status === 'cancelled') {
      // Already cancelled — only delete
    }
    if (quiz.status !== 'finished') {
      actions.push({
        label: isActive ? 'Cancelar quiz' : 'Excluir quiz',
        icon: <Trash2 size={16} color={colors.destructive} strokeWidth={2} />,
        onPress: handleDelete,
        destructive: true,
      });
    } else {
      actions.push({
        label: 'Excluir quiz',
        icon: <Trash2 size={16} color={colors.destructive} strokeWidth={2} />,
        onPress: handleDelete,
        destructive: true,
      });
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={[styles.sheetContainer, { backgroundColor: colors.card }]}
          onPress={() => {}}
        >
          <View style={styles.sheetHandle} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]} numberOfLines={2}>
            {quiz.name}
          </Text>
          <View style={[styles.sheetDivider, { backgroundColor: colors.border }]} />
          {actions.map((action, i) => (
            <TouchableOpacity
              key={i}
              onPress={action.onPress}
              activeOpacity={0.7}
              style={styles.actionRow}
            >
              {action.icon}
              <Text
                style={[
                  styles.actionLabel,
                  { color: action.destructive ? colors.destructive : colors.foreground },
                ]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.cancelAction, { borderTopColor: colors.border }]}
          >
            <X size={16} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>Fechar</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function LiveQuizCardItem({
  quiz,
  onMenuPress,
}: {
  quiz: LiveQuizCard;
  onMenuPress: (quiz: LiveQuizCard) => void;
}) {
  const { colors } = useColorScheme();
  const statusColor = STATUS_COLOR[quiz.status];

  const handlePress = () => {
    if (quiz.status === 'finished') {
      router.push(`/quiz-ao-vivo/${quiz.id}/ranking` as any);
    } else {
      router.push(`/quiz-ao-vivo/${quiz.id}/sala` as any);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.75}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={[styles.statusText, { color: statusColor }]}>{STATUS_LABEL[quiz.status]}</Text>
        <TouchableOpacity
          onPress={() => onMenuPress(quiz)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ marginLeft: 'auto' }}
        >
          <MoreVertical size={18} color={colors.mutedForeground} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={2}>
        {quiz.name}
      </Text>

      {quiz.description ? (
        <Text style={[styles.cardDesc, { color: colors.mutedForeground }]} numberOfLines={1}>
          {quiz.description}
        </Text>
      ) : null}

      <View style={styles.cardMeta}>
        <View style={styles.metaItem}>
          <Users size={13} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {quiz.participant_count}/{quiz.max_participants > 0 ? quiz.max_participants : '∞'}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={13} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {quiz.time_per_question}s/questão
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Zap size={13} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {quiz.question_count} questões
          </Text>
        </View>
      </View>

      {quiz.join_code && quiz.status !== 'finished' && quiz.status !== 'cancelled' ? (
        <View style={[styles.codeRow, { backgroundColor: colors.muted }]}>
          <KeyRound size={13} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.codeText, { color: colors.foreground }]}>PIN: {quiz.join_code}</Text>
        </View>
      ) : null}

      <View style={styles.cardFooter}>
        <View style={styles.disciplinesRow}>
          {quiz.disciplines.slice(0, 2).map((d) => (
            <View key={d.id} style={[styles.disciplineChip, { backgroundColor: colors.muted }]}>
              <Text
                style={[styles.disciplineText, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {d.name}
              </Text>
            </View>
          ))}
          {quiz.disciplines.length > 2 ? (
            <View style={[styles.disciplineChip, { backgroundColor: colors.muted }]}>
              <Text style={[styles.disciplineText, { color: colors.mutedForeground }]}>
                +{quiz.disciplines.length - 2}
              </Text>
            </View>
          ) : null}
        </View>
        <ChevronRight size={16} color={colors.mutedForeground} strokeWidth={2} />
      </View>
    </TouchableOpacity>
  );
}

export default function LiveQuizIndexScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [menuQuiz, setMenuQuiz] = useState<LiveQuizCard | null>(null);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['live-quizzes'],
    queryFn: LiveQuizAPI.list,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => LiveQuizAPI.delete(id),
    onSuccess: () => {
      toastSuccess('Quiz excluído');
      queryClient.invalidateQueries({ queryKey: ['live-quizzes'] });
      setDeleteId(null);
    },
    onError: (err: any) => toastError('Erro ao excluir', err.message),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => LiveQuizAPI.cancel(id),
    onSuccess: () => {
      toastSuccess('Quiz cancelado');
      queryClient.invalidateQueries({ queryKey: ['live-quizzes'] });
    },
    onError: (err: any) => toastError('Erro ao cancelar', err.message),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View>
            <Text style={styles.headerTitle}>Quiz ao Vivo</Text>
            <Text style={styles.headerSub}>Competições em tempo real</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.push('/quiz-ao-vivo/entrar' as any)}
              style={styles.headerBtn}
            >
              <KeyRound size={18} color="#fff" strokeWidth={2.5} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/quiz-ao-vivo/criar' as any)}
              style={[styles.headerBtn, { backgroundColor: 'rgba(255,255,255,0.25)' }]}
            >
              <Plus size={18} color="#fff" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl mb-3" />
          ))
        ) : !data || data.length === 0 ? (
          <EmptyState
            title="Nenhum quiz ao vivo"
            description="Crie um quiz para competir com amigos em tempo real, ou entre usando um código PIN."
            actionLabel="Criar quiz"
            onAction={() => router.push('/quiz-ao-vivo/criar' as any)}
          />
        ) : (
          <>
            {/* Enter by code CTA — visible to all (for joining OTHER quizzes) */}
            <TouchableOpacity
              onPress={() => router.push('/quiz-ao-vivo/entrar' as any)}
              style={[
                styles.enterCard,
                { backgroundColor: colors.card, borderColor: colors.primary + '44' },
              ]}
            >
              <View style={[styles.enterIcon, { backgroundColor: colors.primary + '18' }]}>
                <KeyRound size={20} color={colors.primary} strokeWidth={2.5} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.enterTitle, { color: colors.foreground }]}>
                  Entrar com PIN
                </Text>
                <Text style={[styles.enterDesc, { color: colors.mutedForeground }]}>
                  Digite o código de 6 dígitos
                </Text>
              </View>
              <ChevronRight size={18} color={colors.primary} strokeWidth={2} />
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              Meus quizzes
            </Text>

            {data.map((quiz) => (
              <LiveQuizCardItem key={quiz.id} quiz={quiz} onMenuPress={setMenuQuiz} />
            ))}
          </>
        )}
      </ScrollView>

      {/* Actions Sheet */}
      <QuizActionsSheet
        visible={!!menuQuiz}
        quiz={menuQuiz}
        onClose={() => setMenuQuiz(null)}
        onDelete={(id) => setDeleteId(id)}
        onCancel={(id) => cancelMutation.mutate(id)}
      />

      <AppDialog
        visible={!!deleteId}
        title="Excluir quiz?"
        message="Esta ação não pode ser desfeita. O quiz e todos os dados serão removidos."
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onDismiss={() => setDeleteId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardName: { fontSize: 16, fontWeight: '800', lineHeight: 22 },
  cardDesc: { fontSize: 13 },
  cardMeta: { flexDirection: 'row', gap: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12 },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  codeText: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  disciplinesRow: { flexDirection: 'row', gap: 6, flex: 1, flexWrap: 'wrap' },
  disciplineChip: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: 150,
  },
  disciplineText: { fontSize: 11, fontWeight: '600' },
  enterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  enterIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enterTitle: { fontSize: 14, fontWeight: '700' },
  enterDesc: { fontSize: 12, marginTop: 1 },
  // Actions sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 12,
    gap: 4,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  sheetDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 4,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  cancelAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 8,
  },
});
