import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  BackHandler,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Image as ExpoImage } from 'expo-image';
import { ChevronLeft, ChevronRight, Check, X, Clock, BookOpen } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ParticipationAPI } from '@/api/participation';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { secondsToTimer } from '@/utils/date';
import { QuestionPlay } from '@/types/question';
import { toastError, toastSuccess } from '@/components/ui/Toast';
import { cn } from '@/utils/cn';

export default function ParticiparScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();

  const [participationId, setParticipationId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionPlay[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [finishing, setFinishing] = useState(false);

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const startMutation = useMutation({
    mutationFn: () => ParticipationAPI.start(id!),
    onSuccess: (data) => {
      setParticipationId(data.participation_id);
      setQuestions(data.questions);
    },
    onError: (err: any) => toastError('Erro ao iniciar', err.message),
  });

  useEffect(() => {
    startMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (quiz?.time_limit_minutes) {
      setTimeRemaining(quiz.time_limit_minutes * 60);
    }
  }, [quiz?.time_limit_minutes]);

  useEffect(() => {
    if (timeRemaining === null || !participationId) return;
    if (timeRemaining <= 0) {
      handleFinishRef.current();
      return;
    }
    const t = setTimeout(() => setTimeRemaining((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [timeRemaining, participationId]);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert(
        'Sair da prova?',
        'Seu progresso será mantido mas o timer continuará correndo.',
        [
          { text: 'Continuar', style: 'cancel' },
          { text: 'Sair', style: 'destructive', onPress: () => router.back() },
        ],
      );
      return true;
    });
    return () => handler.remove();
  }, []);

  const handleSelect = async (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    if (!participationId) return;
    try {
      await ParticipationAPI.answer(id!, participationId, questionId, optionId);
    } catch (err: any) {
      toastError('Erro ao salvar resposta', err.message);
    }
  };

  const handleFinish = async () => {
    if (!participationId || finishing) return;
    setFinishing(true);
    try {
      const result = await ParticipationAPI.finish(id!, participationId);
      toastSuccess('Prova finalizada', `${result.percentage.toFixed(0)}% de acerto`);
      router.replace({
        pathname: `/simulados/${id}/gabarito/${participationId}` as any,
      } as any);
    } catch (err: any) {
      toastError('Erro ao finalizar', err.message);
      setFinishing(false);
    }
  };

  const handleFinishRef = useRef(handleFinish);
  handleFinishRef.current = handleFinish;

  const handleFinishPress = () => {
    const total = questions.length;
    const answered = Object.keys(answers).length;
    Alert.alert(
      'Finalizar prova?',
      `Você respondeu ${answered} de ${total} questões.`,
      [
        { text: 'Continuar', style: 'cancel' },
        { text: 'Finalizar', onPress: handleFinish },
      ],
    );
  };

  if (startMutation.isPending || questions.length === 0) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Participando" showBack={false} />
        <View className="flex-1 items-center justify-center gap-4">
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              backgroundColor: `${colors.primary}18`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={32} color={colors.primary} />
          </View>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-muted-foreground text-base font-medium">
            {startMutation.isError ? 'Erro ao carregar questões.' : 'Carregando questões...'}
          </Text>
        </View>
      </View>
    );
  }

  const current = questions[currentIndex];
  const total = questions.length;
  const progress = (currentIndex + 1) / total;
  const answeredCount = Object.keys(answers).length;
  const timerColor =
    timeRemaining === null
      ? colors.foreground
      : timeRemaining < (quiz?.time_limit_minutes ?? 1) * 60 * 0.1
      ? colors.destructive
      : timeRemaining < (quiz?.time_limit_minutes ?? 1) * 60 * 0.25
      ? colors.warning
      : colors.foreground;

  return (
    <View className="flex-1 bg-background">
      <View className="px-4 py-3 bg-card border-b border-border">
        <View className="flex-row items-center justify-between mb-2">
          <Pressable
            onPress={() => Alert.alert('Sair?', 'Deseja mesmo sair da prova?', [
              { text: 'Não', style: 'cancel' },
              { text: 'Sim', style: 'destructive', onPress: () => router.back() },
            ])}
            accessibilityRole="button"
            accessibilityLabel="Sair"
          >
            <X size={22} color={colors.destructive} />
          </Pressable>
          <Text className="text-sm text-muted-foreground">
            {currentIndex + 1} de {total} · {answeredCount} respondidas
          </Text>
          {timeRemaining !== null ? (
            <View className="flex-row items-center gap-1">
              <Clock size={16} color={timerColor} />
              <Text style={{ color: timerColor }} className="font-mono font-semibold">
                {secondsToTimer(timeRemaining)}
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={handleFinishPress}
              disabled={finishing}
              style={({ pressed }) => ({ opacity: pressed || finishing ? 0.6 : 1, padding: 4 })}
              accessibilityRole="button"
              accessibilityLabel="Finalizar prova"
            >
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
                Finalizar
              </Text>
            </Pressable>
          )}
        </View>
        <ProgressBar progress={progress} />
      </View>

      <View className="flex-1 px-4 py-4">
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 pb-4"
          showsVerticalScrollIndicator
        >
          <Text className="text-sm text-muted-foreground">
            Questão {currentIndex + 1}
          </Text>
          {current.image && (
            <ExpoImage
              source={{ uri: current.image }}
              style={{ width: '100%', height: 200, borderRadius: 8 }}
              contentFit="contain"
            />
          )}
          <Text className="text-base text-foreground leading-6">
            {current.text}
          </Text>

          <View className="gap-2 mt-2">
            {current.options
              .sort((a, b) => a.order_index - b.order_index)
              .map((opt) => {
                const selected = answers[current.id] === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => handleSelect(current.id, opt.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    className={cn(
                      'flex-row items-center gap-3 p-3 rounded-lg border-2',
                      selected
                        ? 'border-primary bg-primary/10'
                        : 'border-input bg-card',
                    )}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        borderWidth: 2,
                        borderColor: selected ? colors.primary : colors.input,
                        backgroundColor: selected ? colors.primary : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected && <Check size={14} color={colors.primaryForeground} />}
                    </View>
                    <Text
                      className={cn(
                        'flex-1 text-base',
                        selected ? 'text-primary font-semibold' : 'text-foreground',
                      )}
                    >
                      {opt.text}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </ScrollView>

        <View className="flex-row gap-3 pt-3 border-t border-border">
          <Button
            variant="outline"
            onPress={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <View className="flex-row items-center gap-1">
              <ChevronLeft size={18} color={colors.primary} />
              <Text className="text-primary font-semibold">Anterior</Text>
            </View>
          </Button>
          {currentIndex === total - 1 ? (
            <Button
              onPress={handleFinishPress}
              loading={finishing}
              className="flex-1"
            >
              <Text className="text-primary-foreground font-semibold">Finalizar</Text>
            </Button>
          ) : (
            <Button
              onPress={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
              className="flex-1"
            >
              <View className="flex-row items-center gap-1">
                <Text className="text-primary-foreground font-semibold">Próxima</Text>
                <ChevronRight size={18} color={colors.primaryForeground} />
              </View>
            </Button>
          )}
        </View>
      </View>
    </View>
  );
}
