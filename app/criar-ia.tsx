import { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  BackHandler,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  Brain,
  Upload,
  FileText,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Globe,
  Lock,
  Clock,
  Infinity,
  RotateCcw,
  Play,
  Eye,
} from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { SIMULADOS_SUBSCRIPTION_REQUIRED } from '@/constants/subscription';
import { useAuthStore } from '@/store/authStore';
import { Header } from '@/components/layout/Header';
import { toastError } from '@/components/ui/Toast';
import { AppDialog } from '@/components/ui/AppDialog';
import { uploadMultipart, apiRequest } from '@/api/client';

// ── Types ──────────────────────────────────────────────────────────────────────
type Step =
  | 'upload'
  | 'cargos'
  | 'visibility'
  | 'duration'
  | 'cotas'
  | 'localidades'
  | 'attempts'
  | 'timelimit'
  | 'generating'
  | 'done'
  | 'error';

type Visibility = 'public' | 'private';
type Duration = 'indeterminate' | '7d' | '30d' | '60d' | '90d';

interface PdfFile {
  uri: string;
  name: string;
  type: string;
}
interface Localidade {
  id: string;
  city_name: string;
  state_code: string;
  immediate_vacancies: number;
}
interface DoneReport {
  total_questions?: number;
  generated_count?: number;
  adherence_percentage?: number;
  banca?: string;
}

// ── Constants ──────────────────────────────────────────────────────────────────
const CONFIG_STEPS: Step[] = [
  'upload',
  'cargos',
  'visibility',
  'duration',
  'cotas',
  'localidades',
  'attempts',
  'timelimit',
];

const PHASES = [
  'Analisando estrutura do edital',
  'Extraindo conteúdo programático',
  'Identificando tópicos e subtópicos',
  'Mapeando questões potenciais',
  'Gerando banco de questões',
  'Validando alternativas',
  'Calculando pontuação e gabarito',
  'Aplicando regras de pontuação',
  'Criando estrutura do simulado',
  'Finalizando e publicando',
];

const DURATION_OPTIONS: { key: Duration; label: string; sub: string }[] = [
  { key: 'indeterminate', label: 'Sem prazo', sub: 'Aberto permanentemente' },
  { key: '7d', label: '7 dias', sub: 'Encerra em 1 semana' },
  { key: '30d', label: '30 dias', sub: 'Encerra em 1 mês' },
  { key: '60d', label: '60 dias', sub: 'Encerra em 2 meses' },
  { key: '90d', label: '90 dias', sub: 'Encerra em 3 meses' },
];

const ATTEMPTS_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: '∞ Ilimitadas' },
  { value: 1, label: '1 tentativa' },
  { value: 2, label: '2 tentativas' },
  { value: 3, label: '3 tentativas' },
  { value: 5, label: '5 tentativas' },
];

const TIMELIMIT_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: 'Sem limite' },
  { value: 60, label: '60 min' },
  { value: 90, label: '90 min' },
  { value: 120, label: '2 h' },
  { value: 180, label: '3 h' },
  { value: 240, label: '4 h' },
  { value: 300, label: '5 h' },
  { value: 360, label: '6 h' },
];

function endDateFromDuration(d: Duration): string | null {
  if (d === 'indeterminate') return null;
  const days = parseInt(d, 10);
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

// ── Sub-components (defined outside to satisfy react-hooks/static-components) ──
type Colors = ReturnType<typeof import('@/hooks/useColorScheme').useColorScheme>['colors'];

function OptionCard({
  selected,
  onPress,
  children,
  colors,
  primary,
}: {
  selected: boolean;
  onPress: () => void;
  children: React.ReactNode;
  colors: Colors;
  primary: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        borderWidth: 2,
        borderColor: selected ? primary : colors.border,
        borderRadius: 14,
        padding: 14,
        backgroundColor: selected ? `${primary}10` : colors.card,
        flex: 1,
      }}
    >
      {children}
    </TouchableOpacity>
  );
}

function SelectionPill({
  label,
  selected,
  onPress,
  colors,
  primary,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  colors: Colors;
  primary: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: selected ? primary : colors.border,
        backgroundColor: selected ? `${primary}12` : colors.muted,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: '600',
          color: selected ? primary : colors.mutedForeground,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function SectionTitle({ children, colors }: { children: string; colors: Colors }) {
  return (
    <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground, marginBottom: 6 }}>
      {children}
    </Text>
  );
}

function SectionSub({ children, colors }: { children: React.ReactNode; colors: Colors }) {
  return (
    <Text style={{ fontSize: 14, color: colors.mutedForeground, lineHeight: 20, marginBottom: 20 }}>
      {children}
    </Text>
  );
}

function CargoBadge({
  cargo,
  colors,
  primary,
}: {
  cargo: string;
  colors: Colors;
  primary: string;
}) {
  if (!cargo) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: colors.muted,
        borderRadius: 10,
        padding: 10,
        marginBottom: 16,
      }}
    >
      <FileText size={14} color={primary} />
      <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Cargo: </Text>
      <Text
        style={{ fontSize: 12, fontWeight: '700', color: colors.foreground, flex: 1 }}
        numberOfLines={1}
      >
        {cargo}
      </Text>
    </View>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────────
export default function CriarIaScreen() {
  const requiresSubscription = useAuthStore((s) => s.canAccessSimulados === false);
  const { colors, isDark } = useColorScheme();

  const [exitDialog, setExitDialog] = useState(false);
  const [step, setStep] = useState<Step>('upload');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('Iniciando...');
  const [currentPhase, setCurrentPhase] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const [pdfFile, setPdfFile] = useState<PdfFile | null>(null);
  const [cargos, setCargos] = useState<string[]>([]);
  const [cargo, setCargo] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [duration, setDuration] = useState<Duration>('indeterminate');
  const [cotas, setCotas] = useState<string[]>([]);
  const [cota, setCota] = useState('');
  const [localidades, setLocalidades] = useState<Localidade[]>([]);
  const [localidade, setLocalidade] = useState('');
  const [attempts, setAttempts] = useState<number | null>(null);
  const [timelimit, setTimelimit] = useState<number | null>(null);
  const [quizId, setQuizId] = useState('');
  const [doneReport, setDoneReport] = useState<DoneReport | null>(null);

  // Acompanhamento do job por consulta periódica ao status (mesma regra do web):
  // SSE prendia um worker do backend o job inteiro e o fetch do React Native não lê stream.
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopPolling = useCallback(() => {
    if (pollRef.current) clearTimeout(pollRef.current);
    pollRef.current = null;
  }, []);
  useEffect(() => stopPolling, [stopPolling]);

  const reset = useCallback(() => {
    stopPolling();
    setStep('upload');
    setLoading(false);
    setProgress(0);
    setProgressMsg('Iniciando...');
    setCurrentPhase(0);
    setErrorMsg('');
    setPdfFile(null);
    setCargos([]);
    setCargo('');
    setVisibility('public');
    setDuration('indeterminate');
    setCotas([]);
    setCota('');
    setLocalidades([]);
    setLocalidade('');
    setAttempts(null);
    setTimelimit(null);
    setQuizId('');
    setDoneReport(null);
  }, [stopPolling]);

  // Intercept Android back button during generation
  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        if (step === 'generating') {
          setExitDialog(true);
          return true;
        }
        return false;
      };
      const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => sub.remove();
    }, [step]),
  );

  // ── Step handlers ────────────────────────────────────────────────────────────
  const pickPdf = async () => {
    if (requiresSubscription) return toastError('Erro ao criar', SIMULADOS_SUBSCRIPTION_REQUIRED);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > 20 * 1024 * 1024) {
        toastError('Arquivo muito grande', 'Máximo 20MB por arquivo');
        return;
      }
      const file: PdfFile = { uri: asset.uri, name: asset.name, type: 'application/pdf' };
      setPdfFile(file);
      // Immediately start processing the PDF
      setLoading(true);
      const data = await uploadMultipart('/simulados/ai/simulado/cargos/', file, {});
      setCargos(data.cargos ?? []);
      setStep('cargos');
    } catch (e: any) {
      toastError('Erro ao processar PDF', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCargoNext = () => {
    if (!cargo) return;
    setStep('visibility');
  };

  const handleVisibilityNext = () => setStep('duration');

  const handleDurationNext = async () => {
    if (!pdfFile) return;
    setLoading(true);
    try {
      const data = await uploadMultipart('/simulados/ai/simulado/cotas/', pdfFile, { cargo });
      setCotas(data.cotas ?? []);
      setStep('cotas');
    } catch (e: any) {
      toastError('Erro', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCotaNext = async () => {
    if (!cota || !pdfFile) return;
    setLoading(true);
    try {
      const data = await uploadMultipart('/simulados/ai/simulado/localidades/', pdfFile, {
        cargo,
        cota,
      });
      const locs: Localidade[] = data.localidades ?? [];
      setLocalidades(locs);
      if (locs.length === 1) {
        setLocalidade(locs[0].id);
        setStep('attempts');
      } else {
        setStep('localidades');
      }
    } catch (e: any) {
      toastError('Erro', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLocalidadeNext = () => {
    if (!localidade) return;
    setStep('attempts');
  };

  const handleAttemptsNext = () => setStep('timelimit');

  const handleGenerate = async () => {
    if (requiresSubscription) return toastError('Erro ao criar', SIMULADOS_SUBSCRIPTION_REQUIRED);
    if (!pdfFile) return;
    setStep('generating');
    setProgress(0);
    setCurrentPhase(0);
    setProgressMsg('Iniciando geração...');

    const fields: Record<string, string> = {
      cargo,
      cota,
      localidade_id: localidade,
      visibility,
      is_indeterminate: duration === 'indeterminate' ? 'true' : 'false',
    };
    if (duration !== 'indeterminate') {
      const end = endDateFromDuration(duration);
      if (end) fields.end_date = end;
    }
    if (attempts !== null) fields.allowed_attempts = String(attempts);
    if (timelimit !== null) fields.time_limit_minutes = String(timelimit);

    try {
      const data = await uploadMultipart('/simulados/ai/simulado/gerar/', pdfFile, fields);
      const jobId = data.job_id;
      stopPolling();

      const poll = async () => {
        try {
          const job = await apiRequest<any>(`/simulados/ai/simulado/${jobId}/status/`);
          // O backend envia o progresso de 0 a 100; a tela trabalha de 0 a 1
          if (typeof job?.progress === 'number') {
            const pct = Math.max(
              0,
              Math.min(1, job.progress > 1 ? job.progress / 100 : job.progress),
            );
            setProgress(pct);
            setCurrentPhase(Math.min(Math.floor(pct * PHASES.length), PHASES.length - 1));
          }
          if (job?.message) setProgressMsg(job.message);

          if (job?.status === 'done') {
            const report = job.result ?? {};
            const id = job.simulado_id ?? report.simulado_id ?? job.quiz_id;
            if (!id) throw new Error('Simulado gerado sem identificador');
            setProgress(1);
            setQuizId(String(id));
            setDoneReport({
              total_questions: report.total_questoes ?? report.total_questions,
              generated_count: report.total_geradas ?? report.generated_count,
              adherence_percentage: report.aderencia_pct ?? report.adherence_percentage,
              banca: report.banca,
            });
            setStep('done');
          } else if (job?.status === 'error') {
            setErrorMsg(job.error ?? job.message ?? 'Erro ao gerar simulado');
            setStep('error');
          } else {
            pollRef.current = setTimeout(poll, 2500);
          }
        } catch (err: any) {
          // Permissão negada ou job inexistente não se resolvem tentando de novo
          if (
            err?.status === 403 ||
            err?.status === 404 ||
            err?.message === 'Simulado gerado sem identificador'
          ) {
            setErrorMsg(err.message ?? 'Erro ao gerar simulado');
            setStep('error');
            return;
          }
          pollRef.current = setTimeout(poll, 3500);
        }
      };
      poll();
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Erro ao gerar simulado');
      setStep('error');
    }
  };

  // ── Derived values ────────────────────────────────────────────────────────────
  const PRIMARY = colors.primary ?? '#4338ca';
  const isConfigStep = CONFIG_STEPS.includes(step);
  const configIdx = CONFIG_STEPS.indexOf(step);
  const globalProgress = configIdx >= 0 ? (configIdx + 1) / CONFIG_STEPS.length : 1;

  // ── Render ───────────────────────────────────────────────────────────────────
  const stepLabel = isConfigStep
    ? `${configIdx + 1} / ${CONFIG_STEPS.length}`
    : step === 'generating'
      ? 'Gerando...'
      : step === 'done'
        ? 'Concluído'
        : step === 'error'
          ? 'Erro'
          : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        title="Criar com IA"
        showBack
        rightAction={
          stepLabel ? (
            <View
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>{stepLabel}</Text>
            </View>
          ) : undefined
        }
      />

      {/* Step progress bar */}
      {isConfigStep && (
        <View style={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 2 }}>
          <View
            style={{
              height: 3,
              borderRadius: 2,
              backgroundColor: colors.muted,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: '100%',
                borderRadius: 2,
                width: `${globalProgress * 100}%`,
                backgroundColor: PRIMARY,
              }}
            />
          </View>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ══ UPLOAD STEP ══════════════════════════════════════════════════════ */}
        {step === 'upload' && (
          <View style={{ gap: 16 }}>
            <SectionTitle colors={colors}>Upload do Edital</SectionTitle>
            <SectionSub colors={colors}>
              Faça upload do edital em PDF. A IA irá extrair cargos, cotas e vagas automaticamente
              para criar o simulado.
            </SectionSub>

            <TouchableOpacity
              onPress={pickPdf}
              disabled={loading}
              activeOpacity={0.75}
              style={{
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: loading ? colors.border : PRIMARY,
                borderRadius: 20,
                padding: 52,
                alignItems: 'center',
                gap: 16,
                backgroundColor: loading ? colors.muted : `${PRIMARY}0D`,
              }}
            >
              {loading ? (
                <>
                  <ActivityIndicator color={PRIMARY} size="large" />
                  <Text style={{ fontSize: 15, color: PRIMARY, fontWeight: '700' }}>
                    Processando PDF...
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                    Extraindo cargos e vagas
                  </Text>
                </>
              ) : (
                <>
                  <View
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 22,
                      backgroundColor: `${PRIMARY}18`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Upload size={34} color={PRIMARY} />
                  </View>
                  <View style={{ alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: PRIMARY }}>
                      Selecionar PDF
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                      Edital do concurso · máx. 20MB
                    </Text>
                  </View>
                </>
              )}
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                marginTop: 4,
                backgroundColor: `${PRIMARY}0A`,
                borderRadius: 12,
                padding: 14,
              }}
            >
              <Brain size={18} color={PRIMARY} style={{ marginTop: 1 }} />
              <Text
                style={{ flex: 1, fontSize: 13, color: colors.mutedForeground, lineHeight: 19 }}
              >
                A IA analisa o edital e gera questões personalizadas para o cargo e banca do
                concurso.
              </Text>
            </View>
          </View>
        )}

        {/* ══ CARGOS STEP ══════════════════════════════════════════════════════ */}
        {step === 'cargos' && (
          <View>
            <SectionTitle colors={colors}>Escolha o Cargo</SectionTitle>
            <SectionSub colors={colors}>
              {cargos.length} cargo{cargos.length !== 1 ? 's' : ''} encontrado
              {cargos.length !== 1 ? 's' : ''} no edital. Selecione o cargo para o qual quer
              treinar.
            </SectionSub>

            {pdfFile && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: colors.muted,
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 16,
                }}
              >
                <FileText size={14} color={PRIMARY} />
                <Text
                  style={{ flex: 1, fontSize: 12, color: colors.foreground, fontWeight: '500' }}
                  numberOfLines={1}
                >
                  {pdfFile.name}
                </Text>
              </View>
            )}

            <View style={{ gap: 8, marginBottom: 24 }}>
              {cargos.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCargo(c)}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: cargo === c ? PRIMARY : colors.border,
                    backgroundColor: cargo === c ? `${PRIMARY}10` : colors.card,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontWeight: cargo === c ? '700' : '500',
                      color: cargo === c ? PRIMARY : colors.foreground,
                    }}
                    numberOfLines={2}
                  >
                    {c}
                  </Text>
                  {cargo === c && <CheckCircle size={18} color={PRIMARY} />}
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              onPress={handleCargoNext}
              disabled={!cargo}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ VISIBILITY STEP ══════════════════════════════════════════════════ */}
        {step === 'visibility' && (
          <View>
            <SectionTitle colors={colors}>Visibilidade</SectionTitle>
            <SectionSub colors={colors}>
              Quem poderá encontrar e participar deste simulado?
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
              <OptionCard
                selected={visibility === 'public'}
                onPress={() => setVisibility('public')}
                colors={colors}
                primary={PRIMARY}
              >
                <View style={{ alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      backgroundColor: visibility === 'public' ? `${PRIMARY}18` : colors.muted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Globe
                      size={24}
                      color={visibility === 'public' ? PRIMARY : colors.mutedForeground}
                    />
                  </View>
                  <View style={{ alignItems: 'center', gap: 3 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: visibility === 'public' ? PRIMARY : colors.foreground,
                      }}
                    >
                      Público
                    </Text>
                    <Text
                      style={{ fontSize: 12, color: colors.mutedForeground, textAlign: 'center' }}
                    >
                      Qualquer pessoa pode participar
                    </Text>
                  </View>
                </View>
              </OptionCard>

              <OptionCard
                selected={visibility === 'private'}
                onPress={() => setVisibility('private')}
                colors={colors}
                primary={PRIMARY}
              >
                <View style={{ alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      backgroundColor: visibility === 'private' ? `${PRIMARY}18` : colors.muted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Lock
                      size={24}
                      color={visibility === 'private' ? PRIMARY : colors.mutedForeground}
                    />
                  </View>
                  <View style={{ alignItems: 'center', gap: 3 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: visibility === 'private' ? PRIMARY : colors.foreground,
                      }}
                    >
                      Privado
                    </Text>
                    <Text
                      style={{ fontSize: 12, color: colors.mutedForeground, textAlign: 'center' }}
                    >
                      Apenas convidados
                    </Text>
                  </View>
                </View>
              </OptionCard>
            </View>

            <AppButton
              onPress={handleVisibilityNext}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ DURATION STEP ════════════════════════════════════════════════════ */}
        {step === 'duration' && (
          <View>
            <SectionTitle colors={colors}>Período de Disponibilidade</SectionTitle>
            <SectionSub colors={colors}>
              Por quanto tempo este simulado ficará disponível para participação?
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ gap: 8, marginBottom: 24 }}>
              {DURATION_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => setDuration(opt.key)}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: duration === opt.key ? PRIMARY : colors.border,
                    backgroundColor: duration === opt.key ? `${PRIMARY}10` : colors.card,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      backgroundColor: duration === opt.key ? `${PRIMARY}18` : colors.muted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {opt.key === 'indeterminate' ? (
                      <Infinity
                        size={18}
                        color={duration === opt.key ? PRIMARY : colors.mutedForeground}
                      />
                    ) : (
                      <Clock
                        size={18}
                        color={duration === opt.key ? PRIMARY : colors.mutedForeground}
                      />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: duration === opt.key ? PRIMARY : colors.foreground,
                      }}
                    >
                      {opt.label}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{opt.sub}</Text>
                  </View>
                  {duration === opt.key && <CheckCircle size={18} color={PRIMARY} />}
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              onPress={handleDurationNext}
              loading={loading}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ COTAS STEP ═══════════════════════════════════════════════════════ */}
        {step === 'cotas' && (
          <View>
            <SectionTitle colors={colors}>Modalidade de Participação</SectionTitle>
            <SectionSub colors={colors}>
              Selecione a cota ou modalidade para a qual deseja gerar o simulado.
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ gap: 8, marginBottom: 24 }}>
              {cotas.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCota(c)}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: cota === c ? PRIMARY : colors.border,
                    backgroundColor: cota === c ? `${PRIMARY}10` : colors.card,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontWeight: cota === c ? '700' : '500',
                      color: cota === c ? PRIMARY : colors.foreground,
                    }}
                  >
                    {c}
                  </Text>
                  {cota === c && <CheckCircle size={18} color={PRIMARY} />}
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              onPress={handleCotaNext}
              loading={loading}
              disabled={!cota}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ LOCALIDADES STEP ═════════════════════════════════════════════════ */}
        {step === 'localidades' && (
          <View>
            <SectionTitle colors={colors}>Local de Concorrência</SectionTitle>
            <SectionSub colors={colors}>
              Selecione a localidade para a qual deseja concorrer.
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ gap: 8, marginBottom: 24 }}>
              {localidades.map((l) => (
                <TouchableOpacity
                  key={l.id}
                  onPress={() => setLocalidade(l.id)}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 16,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: localidade === l.id ? PRIMARY : colors.border,
                    backgroundColor: localidade === l.id ? `${PRIMARY}10` : colors.card,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: localidade === l.id ? '700' : '500',
                        color: localidade === l.id ? PRIMARY : colors.foreground,
                      }}
                    >
                      {l.city_name} — {l.state_code}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      {l.immediate_vacancies} vaga{l.immediate_vacancies !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  {localidade === l.id && <CheckCircle size={18} color={PRIMARY} />}
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              onPress={handleLocalidadeNext}
              disabled={!localidade}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ ATTEMPTS STEP ════════════════════════════════════════════════════ */}
        {step === 'attempts' && (
          <View>
            <SectionTitle colors={colors}>Tentativas Permitidas</SectionTitle>
            <SectionSub colors={colors}>
              Quantas vezes cada participante poderá responder este simulado?
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              {ATTEMPTS_OPTIONS.map((opt) => (
                <SelectionPill
                  key={String(opt.value)}
                  label={opt.label}
                  selected={attempts === opt.value}
                  onPress={() => setAttempts(opt.value)}
                  colors={colors}
                  primary={PRIMARY}
                />
              ))}
            </View>

            <AppButton
              onPress={handleAttemptsNext}
              icon={({ size, color }) => <ChevronRight size={size} color={color} />}
            >
              Continuar
            </AppButton>
          </View>
        )}

        {/* ══ TIMELIMIT STEP ═══════════════════════════════════════════════════ */}
        {step === 'timelimit' && (
          <View>
            <SectionTitle colors={colors}>Tempo Limite</SectionTitle>
            <SectionSub colors={colors}>
              Defina o tempo máximo para responder o simulado. Sem limite deixa o participante
              responder no seu próprio ritmo.
            </SectionSub>
            <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              {TIMELIMIT_OPTIONS.map((opt) => (
                <SelectionPill
                  key={String(opt.value)}
                  label={opt.label}
                  selected={timelimit === opt.value}
                  onPress={() => setTimelimit(opt.value)}
                  colors={colors}
                  primary={PRIMARY}
                />
              ))}
            </View>

            {/* Summary */}
            <View
              style={{
                backgroundColor: colors.muted,
                borderRadius: 14,
                padding: 16,
                gap: 8,
                marginBottom: 24,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.mutedForeground,
                  textTransform: 'uppercase',
                  letterSpacing: 0.6,
                  marginBottom: 4,
                }}
              >
                Resumo
              </Text>
              {[
                { label: 'Cargo', value: cargo },
                { label: 'Cota', value: cota },
                { label: 'Visibilidade', value: visibility === 'public' ? 'Público' : 'Privado' },
                {
                  label: 'Disponibilidade',
                  value: DURATION_OPTIONS.find((d) => d.key === duration)?.label ?? '—',
                },
                {
                  label: 'Tentativas',
                  value: ATTEMPTS_OPTIONS.find((a) => a.value === attempts)?.label ?? '—',
                },
              ].map(({ label, value }) => (
                <View key={label} style={{ flexDirection: 'row', gap: 8 }}>
                  <Text style={{ fontSize: 13, color: colors.mutedForeground, width: 108 }}>
                    {label}
                  </Text>
                  <Text
                    style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, flex: 1 }}
                    numberOfLines={1}
                  >
                    {value}
                  </Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleGenerate}
              activeOpacity={0.88}
              style={{ borderRadius: 14, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  height: 52,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <Brain size={20} color="#fff" />
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#fff' }}>Gerar com IA</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* ══ GENERATING STEP ══════════════════════════════════════════════════ */}
        {step === 'generating' && (
          <View style={{ alignItems: 'center', paddingTop: 16 }}>
            {/* Animated brain icon */}
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 32,
                backgroundColor: PRIMARY,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 24,
                shadowColor: PRIMARY,
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.45,
                shadowRadius: 24,
                elevation: 10,
              }}
            >
              <Brain size={50} color="white" />
            </View>

            <Text
              style={{ fontSize: 22, fontWeight: '800', color: colors.foreground, marginBottom: 8 }}
            >
              Gerando simulado...
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.mutedForeground,
                textAlign: 'center',
                lineHeight: 21,
                marginBottom: 28,
              }}
            >
              {progressMsg}
            </Text>

            {/* Progress bar */}
            <View style={{ width: '100%', marginBottom: 8 }}>
              <View
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.muted,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    height: '100%',
                    borderRadius: 4,
                    width: `${Math.round(progress * 100)}%`,
                    backgroundColor: PRIMARY,
                  }}
                />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Progresso</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: PRIMARY }}>
                  {Math.round(progress * 100)}%
                </Text>
              </View>
            </View>

            {/* Phases list */}
            <View style={{ width: '100%', gap: 10, marginTop: 20 }}>
              {PHASES.map((phase, i) => {
                const done = i < currentPhase;
                const active = i === currentPhase;
                return (
                  <View
                    key={i}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      opacity: done ? 0.5 : active ? 1 : 0.3,
                    }}
                  >
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        backgroundColor: done ? '#16a34a' : active ? PRIMARY : colors.muted,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {done ? (
                        <CheckCircle size={14} color="white" />
                      ) : active ? (
                        <ActivityIndicator
                          size="small"
                          color="white"
                          style={{ transform: [{ scale: 0.65 }] }}
                        />
                      ) : (
                        <Text
                          style={{ fontSize: 9, fontWeight: '700', color: colors.mutedForeground }}
                        >
                          {i + 1}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: active ? '700' : '500',
                        color: done
                          ? colors.mutedForeground
                          : active
                            ? colors.foreground
                            : colors.mutedForeground,
                      }}
                    >
                      {phase}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ══ DONE STEP ════════════════════════════════════════════════════════ */}
        {step === 'done' && (
          <View style={{ paddingTop: 8 }}>
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  backgroundColor: isDark ? 'rgba(22,163,74,0.15)' : '#dcfce7',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle size={52} color="#16a34a" />
              </View>
            </View>

            <Text
              style={{
                fontSize: 24,
                fontWeight: '800',
                color: colors.foreground,
                textAlign: 'center',
                marginBottom: 8,
              }}
            >
              Simulado criado!
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.mutedForeground,
                textAlign: 'center',
                lineHeight: 21,
                marginBottom: 28,
              }}
            >
              A IA analisou o edital e gerou o simulado com sucesso. Revise, publique e compartilhe.
            </Text>

            {/* KPIs */}
            {doneReport && (doneReport.total_questions || doneReport.generated_count) && (
              <View
                style={{
                  flexDirection: 'row',
                  borderRadius: 16,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: colors.border,
                  marginBottom: 20,
                }}
              >
                {[
                  {
                    label: 'Questões',
                    value: String(doneReport.total_questions ?? doneReport.generated_count ?? '—'),
                  },
                  {
                    label: 'Aderência',
                    value:
                      doneReport.adherence_percentage != null
                        ? `${Math.round(doneReport.adherence_percentage)}%`
                        : '—',
                  },
                  { label: 'Banca', value: doneReport.banca ?? '—' },
                ].map(({ label, value }, i, arr) => (
                  <View
                    key={label}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      paddingVertical: 16,
                      borderRightWidth: i < arr.length - 1 ? 1 : 0,
                      borderRightColor: colors.border,
                    }}
                  >
                    <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground }}>
                      {value}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '600',
                        color: colors.mutedForeground,
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        marginTop: 3,
                      }}
                    >
                      {label}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Summary */}
            <View
              style={{
                backgroundColor: colors.muted,
                borderRadius: 14,
                padding: 16,
                gap: 8,
                marginBottom: 28,
              }}
            >
              {[
                { label: 'Cargo', value: cargo },
                { label: 'Modalidade', value: cota },
                { label: 'Visibilidade', value: visibility === 'public' ? 'Público' : 'Privado' },
                {
                  label: 'Disponibilidade',
                  value: DURATION_OPTIONS.find((d) => d.key === duration)?.label ?? '—',
                },
              ].map(({ label, value }) => (
                <View key={label} style={{ flexDirection: 'row', gap: 8 }}>
                  <Text style={{ fontSize: 13, color: colors.mutedForeground, width: 108 }}>
                    {label}
                  </Text>
                  <Text
                    style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, flex: 1 }}
                    numberOfLines={2}
                  >
                    {value}
                  </Text>
                </View>
              ))}
            </View>

            {/* Actions */}
            <View style={{ gap: 12 }}>
              <TouchableOpacity
                onPress={() => router.replace(`/simulados/${quizId}/informacoes` as any)}
                activeOpacity={0.88}
                style={{ borderRadius: 14, overflow: 'hidden' }}
              >
                <LinearGradient
                  colors={['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    height: 52,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                  }}
                >
                  <Eye size={19} color="#fff" />
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#fff' }}>
                    Ver Simulado
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <AppButton
                variant="outline"
                onPress={() => router.replace(`/simulados/${quizId}/participar` as any)}
                icon={({ size, color }) => <Play size={size} color={color} />}
              >
                Participar agora
              </AppButton>
            </View>
          </View>
        )}

        {/* ══ ERROR STEP ═══════════════════════════════════════════════════════ */}
        {step === 'error' && (
          <View style={{ alignItems: 'center', gap: 24, paddingTop: 32 }}>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: isDark ? 'rgba(220,38,38,0.15)' : '#fee2e2',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={52} color="#dc2626" />
            </View>

            <View style={{ alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: colors.foreground }}>
                Erro ao gerar
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.mutedForeground,
                  textAlign: 'center',
                  lineHeight: 21,
                }}
              >
                {errorMsg}
              </Text>
            </View>

            <View style={{ width: '100%', gap: 12 }}>
              <AppButton
                onPress={reset}
                icon={({ size, color }) => <RotateCcw size={size} color={color} />}
              >
                Tentar novamente
              </AppButton>
              <AppButton variant="outline" onPress={() => router.back()}>
                Voltar
              </AppButton>
            </View>
          </View>
        )}
      </ScrollView>

      <AppDialog
        visible={exitDialog}
        title="Geração em andamento"
        message="A IA ainda está gerando o simulado. Deseja sair mesmo assim? O processo continuará em segundo plano."
        confirmLabel="Sair"
        cancelLabel="Aguardar"
        destructive
        onConfirm={() => {
          setExitDialog(false);
          router.back();
        }}
        onDismiss={() => setExitDialog(false)}
      />
    </View>
  );
}
