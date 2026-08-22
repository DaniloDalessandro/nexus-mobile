import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Share,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Copy,
  Users,
  Play,
  X,
  Wifi,
  WifiOff,
  Share2,
  Crown,
  Clock,
  KeyRound,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { useLiveQuizSocket } from '@/hooks/useLiveQuizSocket';
import { LiveParticipant, WsEvent } from '@/types/liveQuiz';
import { Avatar } from '@/components/ui/Avatar';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

function ParticipantRow({ p, isCreator }: { p: LiveParticipant; isCreator: boolean }) {
  const { colors } = useColorScheme();
  return (
    <View style={[styles.participantRow, { borderBottomColor: colors.border }]}>
      <Avatar url={p.avatar_url} name={p.name} size={36} />
      <Text style={[styles.participantName, { color: colors.foreground }]} numberOfLines={1}>
        {p.name}
      </Text>
      {isCreator && <Crown size={14} color="#f59e0b" strokeWidth={2} style={{ marginLeft: 4 }} />}
      <View style={{ marginLeft: 'auto' }}>
        {p.is_connected ? (
          <View style={styles.connectedDot} />
        ) : (
          <View style={[styles.connectedDot, { backgroundColor: '#94a3b8' }]} />
        )}
      </View>
    </View>
  );
}

export default function SalaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const navigatedRef = useRef(false);

  const handleWsEvent = useCallback(
    (event: WsEvent) => {
      if (navigatedRef.current) return;

      if (event.event === 'quiz_started') {
        navigatedRef.current = true;
        router.replace(`/quiz-ao-vivo/${id}/jogar` as any);
      } else if (event.event === 'quiz_cancelled') {
        Alert.alert('Quiz cancelado', 'O criador cancelou o quiz.', [
          { text: 'OK', onPress: () => router.replace('/quiz-ao-vivo/' as any) },
        ]);
      } else if (event.event === 'participant_removed') {
        const ev = event as any;
        if (user && String(ev.user_id) === String(user.id)) {
          Alert.alert('Removido', 'Você foi removido desta sala.', [
            { text: 'OK', onPress: () => router.replace('/quiz-ao-vivo/' as any) },
          ]);
        }
      }
    },
    [id, user],
  );

  const ws = useLiveQuizSocket(id ?? null, handleWsEvent);

  const startMutation = useMutation({
    mutationFn: () => LiveQuizAPI.start(id!),
    onError: (err: any) => toastError('Erro ao iniciar', err.message),
  });

  const cancelMutation = useMutation({
    mutationFn: () => LiveQuizAPI.cancel(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-quizzes'] });
      router.replace('/quiz-ao-vivo/' as any);
    },
    onError: (err: any) => toastError('Erro ao cancelar', err.message),
  });

  const removeMutation = useMutation({
    mutationFn: (participantId: string) => LiveQuizAPI.removeParticipant(id!, participantId),
    onError: (err: any) => toastError('Erro', err.message),
  });

  // If already active (e.g. reconnect), navigate to jogar
  useEffect(() => {
    if (!navigatedRef.current && ws.quiz?.status === 'active') {
      navigatedRef.current = true;
      router.replace(`/quiz-ao-vivo/${id}/jogar` as any);
    } else if (!navigatedRef.current && ws.quiz?.status === 'finished') {
      navigatedRef.current = true;
      router.replace(`/quiz-ao-vivo/${id}/ranking` as any);
    }
  }, [ws.quiz?.status, id]);

  const quiz = ws.quiz;

  const handleShare = async () => {
    if (!quiz?.join_code) return;
    try {
      await Share.share({
        message: `Entre no meu Quiz ao Vivo!\n\nPIN: ${quiz.join_code}\n\nAcesse pelo app Quizzical Brain Builder.`,
      });
    } catch {}
  };

  const handleCopyCode = async () => {
    if (!quiz?.join_code) return;
    await Clipboard.setStringAsync(quiz.join_code);
    toastSuccess('PIN copiado!');
  };

  const confirmCancel = () => {
    Alert.alert('Cancelar quiz?', 'O quiz será encerrado para todos os participantes.', [
      { text: 'Manter', style: 'cancel' },
      { text: 'Cancelar quiz', style: 'destructive', onPress: () => cancelMutation.mutate() },
    ]);
  };

  const confirmRemove = (p: LiveParticipant) => {
    Alert.alert('Remover participante?', `Remover ${p.name} da sala?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => removeMutation.mutate(p.id) },
    ]);
  };

  const isCreator = ws.isCreator;
  const participants = ws.participants;
  const canStart = isCreator && participants.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ArrowLeft size={22} color="#fff" strokeWidth={2.5} />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {quiz?.name ?? 'Carregando...'}
            </Text>
            <Text style={styles.headerSub}>Sala de espera</Text>
          </View>

          {/* WS status */}
          {ws.wsReady ? (
            <Wifi size={18} color="rgba(255,255,255,0.8)" strokeWidth={2} />
          ) : (
            <WifiOff size={18} color="rgba(255,255,255,0.5)" strokeWidth={2} />
          )}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* PIN Card */}
        {quiz?.join_code ? (
          <View
            style={[styles.pinCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <KeyRound size={14} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={[styles.pinLabel, { color: colors.mutedForeground }]}>
                PIN de acesso
              </Text>
            </View>
            <Text style={[styles.pinCode, { color: colors.primary }]}>{quiz.join_code}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <TouchableOpacity
                onPress={handleCopyCode}
                style={[styles.pinBtn, { backgroundColor: colors.muted }]}
              >
                <Copy size={16} color={colors.mutedForeground} strokeWidth={2} />
                <Text style={[styles.pinBtnText, { color: colors.mutedForeground }]}>Copiar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleShare}
                style={[styles.pinBtn, { backgroundColor: colors.primary + '18' }]}
              >
                <Share2 size={16} color={colors.primary} strokeWidth={2} />
                <Text style={[styles.pinBtnText, { color: colors.primary }]}>Compartilhar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Quiz info */}
        {quiz ? (
          <View
            style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.infoRow}>
              <Clock size={15} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                {quiz.time_per_question}s por questão · {quiz.question_count} questões
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Users size={15} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                {participants.length} participante{participants.length !== 1 ? 's' : ''}
                {quiz.max_participants > 0 ? ` de ${quiz.max_participants}` : ''}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Participants */}
        <View
          style={[
            styles.participantsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.participantsTitle, { color: colors.foreground }]}>
            Participantes ({participants.length})
          </Text>

          {participants.length === 0 ? (
            <Text style={[styles.waitingText, { color: colors.mutedForeground }]}>
              Aguardando participantes entrarem com o PIN...
            </Text>
          ) : (
            participants.map((p) => (
              <TouchableOpacity
                key={p.id}
                onLongPress={() => isCreator && p.user_id !== user?.id && confirmRemove(p)}
                delayLongPress={500}
                activeOpacity={0.85}
              >
                <ParticipantRow p={p} isCreator={quiz?.creator_name === p.name && isCreator} />
              </TouchableOpacity>
            ))
          )}
        </View>

        {isCreator ? (
          <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
            Toque longo em um participante para removê-lo.
          </Text>
        ) : null}
      </ScrollView>

      {/* Bottom actions */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        {!quiz ? (
          <View style={[styles.waitingBanner, { backgroundColor: colors.muted }]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.waitingBannerText, { color: colors.mutedForeground }]}>
              Carregando sala...
            </Text>
          </View>
        ) : isCreator ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              onPress={confirmCancel}
              disabled={cancelMutation.isPending}
              style={[styles.cancelBtn, { borderColor: colors.destructive }]}
            >
              <X size={18} color={colors.destructive} strokeWidth={2.5} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => startMutation.mutate()}
              disabled={!canStart || startMutation.isPending}
              activeOpacity={0.82}
              style={[
                styles.startBtn,
                {
                  backgroundColor: colors.primary,
                  opacity: !canStart || startMutation.isPending ? 0.5 : 1,
                  flex: 1,
                },
              ]}
            >
              {startMutation.isPending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Play size={20} color="#fff" strokeWidth={2.5} />
                  <Text style={styles.startBtnText}>Iniciar partida</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.waitingBanner, { backgroundColor: colors.muted }]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.waitingBannerText, { color: colors.mutedForeground }]}>
              Aguardando o criador iniciar...
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  pinCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  pinLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  pinCode: { fontSize: 40, fontWeight: '900', letterSpacing: 10, marginTop: 6 },
  pinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pinBtnText: { fontSize: 13, fontWeight: '700' },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    marginBottom: 12,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: 13 },
  participantsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 4,
    marginBottom: 8,
  },
  participantsTitle: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  waitingText: { fontSize: 14, textAlign: 'center', paddingVertical: 20 },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  participantName: { fontSize: 14, fontWeight: '600', flex: 1 },
  connectedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
  },
  hintText: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  cancelBtn: {
    width: 50,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
    borderRadius: 14,
  },
  startBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  waitingBannerText: { fontSize: 14, fontWeight: '600' },
});
