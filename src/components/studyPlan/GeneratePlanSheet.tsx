import { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { X, Upload, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import { AnalyzeEditalStatus } from '@/types/studyPlan';
import { toastError } from '../ui/Toast';

type Step = 'choose' | 'uploading' | 'cargos' | 'generating' | 'done' | 'quiz-cargo';

interface Props {
  visible: boolean;
  onClose: () => void;
  quizId?: string;
  quizTitle?: string;
  quizCargo?: string;
  quizOrgao?: string;
  quizDisciplineNames?: string[];
  quizBancaName?: string;
  quizBancaSigla?: string;
  quizNatureName?: string;
  onPlanCreated?: (planId: string) => void;
}

export function GeneratePlanSheet({
  visible,
  onClose,
  quizId,
  quizTitle,
  quizCargo,
  quizOrgao,
  quizDisciplineNames,
  quizBancaName,
  quizBancaSigla,
  quizNatureName,
  onPlanCreated,
}: Props) {
  const { colors, isDark } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('choose');
  const [analyzeJobId, setAnalyzeJobId] = useState<string | null>(null);
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeEditalStatus['result'] | null>(null);
  const [selectedCargo, setSelectedCargo] = useState<string>('');
  const [manualCargo, setManualCargo] = useState(quizCargo ?? '');
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [planId, setPlanId] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Declared before effects so they can be referenced inside useEffect closures
  const startPollAnalyze = (jobId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const status = await StudyPlanAPI.analyzeStatus(jobId);
        setProgress(status.progress);
        setStatusMsg(status.message);
        if (status.status === 'done') {
          clearInterval(pollRef.current!);
          setAnalyzeResult(status.result);
          setStep('cargos');
        } else if (status.status === 'error') {
          clearInterval(pollRef.current!);
          toastError('Erro na análise', status.error ?? 'Tente novamente.');
          setStep('choose');
        }
      } catch (e: any) {
        clearInterval(pollRef.current!);
        toastError('Erro', e.message);
        setStep('choose');
      }
    }, 2000);
  };

  const startPollGenerate = (jobId: string, fromQuiz: boolean) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const status = fromQuiz
          ? await StudyPlanAPI.generateFromQuizStatus(jobId)
          : await StudyPlanAPI.generateStatus(jobId);
        setProgress(status.progress);
        setStatusMsg(status.message);
        if (status.status === 'done' && status.plan_id) {
          clearInterval(pollRef.current!);
          setPlanId(status.plan_id);
          setStep('done');
        } else if (status.status === 'error') {
          clearInterval(pollRef.current!);
          toastError('Erro ao gerar plano', status.error ?? 'Tente novamente.');
          setStep('choose');
        }
      } catch (e: any) {
        clearInterval(pollRef.current!);
        toastError('Erro', e.message);
        setStep('choose');
      }
    }, 2000);
  };

  // Reset state when modal closes
  useEffect(() => {
    if (!visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStep('choose');
      setAnalyzeJobId(null);
      setAnalyzeResult(null);
      setSelectedCargo('');
      setManualCargo(quizCargo ?? '');
      setProgress(0);
      setStatusMsg('');
      setPlanId(null);
      if (pollRef.current) clearInterval(pollRef.current);
    }
  }, [visible, quizCargo]);

  // Auto-gera quando vem de um simulado — pula o passo 'choose'
  useEffect(() => {
    if (!visible || !quizId) return;
    const cargo = quizCargo?.trim() ?? '';
    if (cargo) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setManualCargo(cargo);
      setStep('generating');
      setProgress(0);
      setStatusMsg('Gerando plano de estudos...');
      StudyPlanAPI.generateFromQuiz({
        quiz_id: quizId,
        title: quizTitle ?? cargo,
        cargo,
        orgao: quizOrgao,
        discipline_names: quizDisciplineNames,
        banca_name: quizBancaName,
        banca_sigla: quizBancaSigla,
        nature_name: quizNatureName,
      })
        .then((res) => {
          startPollGenerate(res.job_id, true);
        })
        .catch((e: any) => {
          if (e?.status === 409) {
            toastError('Plano já existe', 'Você já tem um plano para este simulado.');
            onClose();
            router.push('/plano-estudos' as any);
          } else {
            toastError('Erro', e.message ?? 'Não foi possível gerar o plano.');
            onClose();
          }
        });
    } else {
      // Sem cargo no simulado — pede apenas o cargo
      setStep('quiz-cargo');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, quizId]);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleUploadPDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      setStep('uploading');
      setProgress(0);
      setStatusMsg('Enviando arquivo...');
      const res = await StudyPlanAPI.analyzeEdital({
        uri: asset.uri,
        name: asset.name,
        type: 'application/pdf',
      });
      setAnalyzeJobId(res.job_id);
      setStatusMsg('Analisando edital com IA...');
      startPollAnalyze(res.job_id);
    } catch (e: any) {
      toastError('Erro', e.message ?? 'Não foi possível enviar o arquivo.');
      setStep('choose');
    }
  };

  const handleGenerateFromEdital = async () => {
    if (!analyzeJobId || !selectedCargo) return;
    setStep('generating');
    setProgress(0);
    setStatusMsg('Gerando plano de estudos...');
    try {
      const res = await StudyPlanAPI.generate(analyzeJobId, selectedCargo);
      startPollGenerate(res.job_id, false);
    } catch (e: any) {
      toastError('Erro', e.message);
      setStep('cargos');
    }
  };

  const handleGenerateFromQuiz = async () => {
    if (!manualCargo.trim()) return;
    setStep('generating');
    setProgress(0);
    setStatusMsg('Gerando plano de estudos...');
    try {
      const res = await StudyPlanAPI.generateFromQuiz({
        quiz_id: quizId,
        title: quizTitle ?? manualCargo,
        cargo: manualCargo.trim(),
        orgao: quizOrgao,
        discipline_names: quizDisciplineNames,
        banca_name: quizBancaName,
        banca_sigla: quizBancaSigla,
        nature_name: quizNatureName,
      });
      startPollGenerate(res.job_id, true);
    } catch (e: any) {
      if ((e as any)?.status === 409) {
        toastError('Plano já existe', 'Você já tem um plano para este simulado.');
        onClose();
        router.push('/plano-estudos' as any);
      } else {
        toastError('Erro', e.message);
        setStep('quiz-cargo');
      }
    }
  };

  const handleViewPlan = () => {
    onClose();
    if (planId) {
      if (onPlanCreated) onPlanCreated(planId);
      router.push(`/plano-estudos/${planId}` as any);
    } else {
      router.push('/plano-estudos' as any);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'quiz-cargo':
        return (
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.foreground }]}>Qual é o cargo?</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Informe o cargo pretendido para gerar seu plano personalizado com IA a partir deste
              simulado.
            </Text>
            <TextInput
              value={manualCargo}
              onChangeText={setManualCargo}
              placeholder="Cargo pretendido..."
              placeholderTextColor={colors.mutedForeground}
              autoFocus
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                },
              ]}
            />
            <Pressable
              onPress={handleGenerateFromQuiz}
              disabled={!manualCargo.trim()}
              style={({ pressed }) => [
                styles.btn,
                { backgroundColor: '#6b38f2', opacity: pressed || !manualCargo.trim() ? 0.7 : 1 },
              ]}
            >
              <Text style={styles.btnText}>Gerar com IA</Text>
              <ChevronRight size={18} color="#fff" />
            </Pressable>
          </View>
        );

      case 'choose':
        return (
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.foreground }]}>Gerar Plano de Estudos</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Faça upload do edital em PDF para gerar um plano de estudos personalizado com IA.
            </Text>
            <Pressable
              onPress={handleUploadPDF}
              style={({ pressed }) => [
                styles.optionCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: 'rgba(107,56,242,0.1)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Upload size={18} color="#6b38f2" />
                </View>
                <Text style={[styles.optionTitle, { color: colors.foreground }]}>
                  Upload de Edital PDF
                </Text>
              </View>
              <Text style={[styles.optionDesc, { color: colors.mutedForeground }]}>
                Faça upload do PDF do edital. A IA extrai os cargos e gera um plano completo.
              </Text>
            </Pressable>
          </View>
        );

      case 'uploading':
        return (
          <View style={[styles.body, styles.centered]}>
            <ActivityIndicator size="large" color="#6b38f2" />
            <Text style={[styles.title, { color: colors.foreground, marginTop: 16 }]}>
              Analisando edital...
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{statusMsg}</Text>
            <View
              style={{
                width: '100%',
                height: 6,
                backgroundColor: colors.border,
                borderRadius: 4,
                marginTop: 12,
              }}
            >
              <View
                style={{
                  height: 6,
                  width: `${progress}%`,
                  backgroundColor: '#6b38f2',
                  borderRadius: 4,
                }}
              />
            </View>
            <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 6 }}>
              {progress}%
            </Text>
          </View>
        );

      case 'cargos':
        return (
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.foreground }]}>Selecione o cargo</Text>
            {analyzeResult?.concurso ? (
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {analyzeResult.concurso}
                {analyzeResult.orgao ? ` — ${analyzeResult.orgao}` : ''}
              </Text>
            ) : null}

            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              {(analyzeResult?.cargos ?? []).map((c, i) => (
                <Pressable
                  key={i}
                  onPress={() => setSelectedCargo(c.cargo)}
                  style={[
                    styles.cargoRow,
                    {
                      borderColor: selectedCargo === c.cargo ? '#6b38f2' : colors.border,
                      backgroundColor:
                        selectedCargo === c.cargo ? 'rgba(107,56,242,0.08)' : colors.card,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground }}>
                      {c.cargo}
                    </Text>
                    {c.escolaridade ? (
                      <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>
                        {c.escolaridade} ·{' '}
                        {c.vagas > 0 ? `${c.vagas} vagas` : 'Vagas não informadas'}
                      </Text>
                    ) : null}
                  </View>
                  {selectedCargo === c.cargo && <CheckCircle2 size={20} color="#6b38f2" />}
                </Pressable>
              ))}

              {(analyzeResult?.cargos ?? []).length === 0 && (
                <>
                  <Text
                    style={[styles.subtitle, { color: colors.mutedForeground, marginBottom: 8 }]}
                  >
                    Nenhum cargo encontrado. Informe manualmente:
                  </Text>
                  <TextInput
                    value={selectedCargo}
                    onChangeText={setSelectedCargo}
                    placeholder="Nome do cargo..."
                    placeholderTextColor={colors.mutedForeground}
                    style={[
                      styles.input,
                      {
                        color: colors.foreground,
                        borderColor: colors.border,
                        backgroundColor: colors.card,
                      },
                    ]}
                  />
                </>
              )}
            </ScrollView>

            <Pressable
              onPress={handleGenerateFromEdital}
              disabled={!selectedCargo.trim()}
              style={({ pressed }) => [
                styles.btn,
                { backgroundColor: '#6b38f2', opacity: pressed || !selectedCargo.trim() ? 0.7 : 1 },
              ]}
            >
              <Text style={styles.btnText}>Gerar plano</Text>
              <ChevronRight size={18} color="#fff" />
            </Pressable>
          </View>
        );

      case 'generating':
        return (
          <View style={[styles.body, styles.centered]}>
            <ActivityIndicator size="large" color="#6b38f2" />
            <Text style={[styles.title, { color: colors.foreground, marginTop: 16 }]}>
              Gerando plano...
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{statusMsg}</Text>
            <View
              style={{
                width: '100%',
                height: 6,
                backgroundColor: colors.border,
                borderRadius: 4,
                marginTop: 12,
              }}
            >
              <View
                style={{
                  height: 6,
                  width: `${progress}%`,
                  backgroundColor: '#6b38f2',
                  borderRadius: 4,
                }}
              />
            </View>
            <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 6 }}>
              {progress}%
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontSize: 12,
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              Isso pode levar alguns segundos. Não feche este painel.
            </Text>
          </View>
        );

      case 'done':
        return (
          <View style={[styles.body, styles.centered]}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                backgroundColor: 'rgba(34,197,94,0.12)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={40} color="#22c55e" strokeWidth={2} />
            </View>
            <Text style={[styles.title, { color: colors.foreground, marginTop: 16 }]}>
              Plano criado!
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Seu plano de estudos personalizado está pronto.
            </Text>
            <Pressable
              onPress={handleViewPlan}
              style={({ pressed }) => [
                styles.btn,
                { backgroundColor: '#6b38f2', opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <Text style={styles.btnText}>Ver meu plano</Text>
              <ChevronRight size={18} color="#fff" />
            </Pressable>
          </View>
        );
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={step === 'choose' || step === 'quiz-cargo' ? onClose : undefined}
      >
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
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Close */}
          {(step === 'choose' || step === 'quiz-cargo') && (
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.muted }]}
            >
              <X size={18} color={colors.mutedForeground} />
            </Pressable>
          )}

          {renderStep()}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingHorizontal: 20,
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 24,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  closeBtn: {
    position: 'absolute',
    top: 18,
    right: 20,
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 14,
    paddingTop: 4,
  },
  centered: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
  },
  optionCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    gap: 8,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  optionDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginTop: 4,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 14,
    marginTop: 4,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 8,
    gap: 10,
  },
});
