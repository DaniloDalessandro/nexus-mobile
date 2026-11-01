import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {
  Brain,
  Upload,
  FileText,
  CheckCircle,
  AlertTriangle,
  X,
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
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/colors';
import { AppButton } from '@/components/ui/AppButton';
import { toastError } from '@/components/ui/Toast';
import { uploadMultipart, apiStream } from '@/api/client';

// ── Types ─────────────────────────────────────────────────────────────────────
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

interface Props {
  visible: boolean;
  onClose: () => void;
}

// ── Helpers (fora do componente para não recriar a cada render) ─────────────
type ThemeColors = (typeof Colors)['light'];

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
  colors: ThemeColors;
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
  colors: ThemeColors;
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

function SectionTitle({ children, colors }: { children: string; colors: ThemeColors }) {
  return (
    <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground, marginBottom: 6 }}>
      {children}
    </Text>
  );
}

function SectionSub({ children, colors }: { children: React.ReactNode; colors: ThemeColors }) {
  return (
    <Text style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 19, marginBottom: 16 }}>
      {children}
    </Text>
  );
}

// Cargo chip shown in subsequent steps
function CargoBadge({
  cargo,
  colors,
  primary,
}: {
  cargo: string | null;
  colors: ThemeColors;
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

// ── Constants ─────────────────────────────────────────────────────────────────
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

// ── Component ─────────────────────────────────────────────────────────────────
export function CreateQuizWithAiSheet({ visible, onClose }: Props) {
  const { colors, isDark } = useColorScheme();

  // State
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

  const reset = useCallback(() => {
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
  }, []);

  const handleClose = () => {
    onClose();
    reset();
  };

  // Progress bar fraction for config steps
  const configIdx = CONFIG_STEPS.indexOf(step);
  const globalProgress = configIdx >= 0 ? (configIdx + 1) / CONFIG_STEPS.length : 1;

  // ── Step handlers ───────────────────────────────────────────────────────────
  const pickPdf = async () => {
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

  const handleVisibilityNext = () => {
    setStep('duration');
  };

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
      // Auto-skip if only one localidade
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

  const handleAttemptsNext = () => {
    setStep('timelimit');
  };

  const handleGenerate = async () => {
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
    if (attempts !== null) {
      fields.allowed_attempts = String(attempts);
    }
    if (timelimit !== null) {
      fields.time_limit_minutes = String(timelimit);
    }

    try {
      const data = await uploadMultipart('/simulados/ai/simulado/gerar/', pdfFile, fields);
      const jobId = data.job_id;
      await apiStream(`/simulados/ai/simulado/${jobId}/stream/`, (event) => {
        if (event.progress != null) {
          const pct = typeof event.progress === 'number' ? event.progress : 0;
          setProgress(pct);
          setCurrentPhase(Math.min(Math.floor(pct * PHASES.length), PHASES.length - 1));
        }
        if (event.message) setProgressMsg(event.message);
        if (event.status === 'done' && event.quiz_id) {
          setQuizId(event.quiz_id);
          setDoneReport({
            total_questions: event.total_questions ?? event.report?.total_questions,
            generated_count: event.generated_count ?? event.report?.generated_count,
            adherence_percentage: event.adherence_percentage ?? event.report?.adherence_percentage,
            banca: event.banca ?? event.report?.banca,
          });
          setStep('done');
        } else if (event.status === 'error') {
          setErrorMsg(event.message ?? 'Erro ao gerar simulado');
          setStep('error');
        }
      });
    } catch (e: any) {
      setErrorMsg(e.message ?? 'Erro ao gerar simulado');
      setStep('error');
    }
  };

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const PRIMARY = colors.primary ?? '#4338ca';

  // ── Render ──────────────────────────────────────────────────────────────────
  const isConfigStep = configIdx >= 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}
          onPress={handleClose}
        >
          <Pressable
            style={{
              backgroundColor: colors.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: '92%',
            }}
            onPress={() => {
              /* absorb touches so overlay close doesn't fire */
            }}
          >
            {/* Handle */}
            <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
              <View
                style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border }}
              />
            </View>
            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* ── Sheet header ── */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 16,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 13,
                      backgroundColor: PRIMARY,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Brain size={22} color="white" />
                  </View>
                  <View>
                    <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground }}>
                      Criar com IA
                    </Text>
                    {isConfigStep && (
                      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                        Etapa {configIdx + 1} de {CONFIG_STEPS.length}
                      </Text>
                    )}
                  </View>
                </View>
                <Pressable onPress={handleClose} hitSlop={12} style={{ padding: 6 }}>
                  <X size={22} color={colors.mutedForeground} />
                </Pressable>
              </View>

              {/* ── Global progress bar ── */}
              {isConfigStep && (
                <View style={{ marginBottom: 24 }}>
                  <View
                    style={{
                      height: 4,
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

              {/* ══ UPLOAD STEP ══════════════════════════════════════════════════════ */}
              {step === 'upload' && (
                <View style={{ gap: 16 }}>
                  <SectionTitle colors={colors}>Upload do Edital</SectionTitle>
                  <SectionSub colors={colors}>
                    Faça upload do edital em PDF. A IA irá extrair cargos, cotas e vagas
                    automaticamente para criar o simulado.
                  </SectionSub>

                  <TouchableOpacity
                    onPress={pickPdf}
                    disabled={loading}
                    activeOpacity={0.75}
                    style={{
                      borderWidth: 2,
                      borderStyle: 'dashed',
                      borderColor: loading ? colors.border : PRIMARY,
                      borderRadius: 18,
                      padding: 44,
                      alignItems: 'center',
                      gap: 14,
                      backgroundColor: loading ? colors.muted : `${PRIMARY}0D`,
                    }}
                  >
                    {loading ? (
                      <>
                        <ActivityIndicator color={PRIMARY} size="large" />
                        <Text style={{ fontSize: 14, color: PRIMARY, fontWeight: '600' }}>
                          Processando PDF...
                        </Text>
                        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                          Extraindo cargos e vagas
                        </Text>
                      </>
                    ) : (
                      <>
                        <View
                          style={{
                            width: 64,
                            height: 64,
                            borderRadius: 20,
                            backgroundColor: `${PRIMARY}18`,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Upload size={30} color={PRIMARY} />
                        </View>
                        <View style={{ alignItems: 'center', gap: 4 }}>
                          <Text style={{ fontSize: 16, fontWeight: '700', color: PRIMARY }}>
                            Selecionar PDF
                          </Text>
                          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                            Edital do concurso · máx. 20MB
                          </Text>
                        </View>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* ══ CARGOS STEP ══════════════════════════════════════════════════════ */}
              {step === 'cargos' && (
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Escolha o Cargo</SectionTitle>
                  <SectionSub colors={colors}>
                    {cargos.length} cargo{cargos.length !== 1 ? 's' : ''} encontrado
                    {cargos.length !== 1 ? 's' : ''} no edital. Selecione o cargo para o qual quer
                    treinar.
                  </SectionSub>

                  {/* PDF badge */}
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
                        style={{
                          flex: 1,
                          fontSize: 12,
                          color: colors.foreground,
                          fontWeight: '500',
                        }}
                        numberOfLines={1}
                      >
                        {pdfFile.name}
                      </Text>
                    </View>
                  )}

                  <View style={{ gap: 8, marginBottom: 20 }}>
                    {cargos.map((c) => (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setCargo(c)}
                        activeOpacity={0.8}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: 14,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: cargo === c ? PRIMARY : colors.border,
                          backgroundColor: cargo === c ? `${PRIMARY}10` : colors.card,
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontSize: 13,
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Visibilidade</SectionTitle>
                  <SectionSub colors={colors}>
                    Quem poderá encontrar e participar deste simulado?
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                    <OptionCard
                      colors={colors}
                      primary={PRIMARY}
                      selected={visibility === 'public'}
                      onPress={() => setVisibility('public')}
                    >
                      <View style={{ alignItems: 'center', gap: 10 }}>
                        <View
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 13,
                            backgroundColor:
                              visibility === 'public' ? `${PRIMARY}18` : colors.muted,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Globe
                            size={22}
                            color={visibility === 'public' ? PRIMARY : colors.mutedForeground}
                          />
                        </View>
                        <View style={{ alignItems: 'center', gap: 3 }}>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: '700',
                              color: visibility === 'public' ? PRIMARY : colors.foreground,
                            }}
                          >
                            Público
                          </Text>
                          <Text
                            style={{
                              fontSize: 11,
                              color: colors.mutedForeground,
                              textAlign: 'center',
                            }}
                          >
                            Qualquer pessoa pode participar
                          </Text>
                        </View>
                      </View>
                    </OptionCard>

                    <OptionCard
                      colors={colors}
                      primary={PRIMARY}
                      selected={visibility === 'private'}
                      onPress={() => setVisibility('private')}
                    >
                      <View style={{ alignItems: 'center', gap: 10 }}>
                        <View
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 13,
                            backgroundColor:
                              visibility === 'private' ? `${PRIMARY}18` : colors.muted,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Lock
                            size={22}
                            color={visibility === 'private' ? PRIMARY : colors.mutedForeground}
                          />
                        </View>
                        <View style={{ alignItems: 'center', gap: 3 }}>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: '700',
                              color: visibility === 'private' ? PRIMARY : colors.foreground,
                            }}
                          >
                            Privado
                          </Text>
                          <Text
                            style={{
                              fontSize: 11,
                              color: colors.mutedForeground,
                              textAlign: 'center',
                            }}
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Período de Disponibilidade</SectionTitle>
                  <SectionSub colors={colors}>
                    Por quanto tempo este simulado ficará disponível para participação?
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View style={{ gap: 8, marginBottom: 20 }}>
                    {DURATION_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt.key}
                        onPress={() => setDuration(opt.key)}
                        activeOpacity={0.8}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 12,
                          padding: 14,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: duration === opt.key ? PRIMARY : colors.border,
                          backgroundColor: duration === opt.key ? `${PRIMARY}10` : colors.card,
                        }}
                      >
                        <View
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            backgroundColor: duration === opt.key ? `${PRIMARY}18` : colors.muted,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {opt.key === 'indeterminate' ? (
                            <Infinity
                              size={16}
                              color={duration === opt.key ? PRIMARY : colors.mutedForeground}
                            />
                          ) : (
                            <Clock
                              size={16}
                              color={duration === opt.key ? PRIMARY : colors.mutedForeground}
                            />
                          )}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: '700',
                              color: duration === opt.key ? PRIMARY : colors.foreground,
                            }}
                          >
                            {opt.label}
                          </Text>
                          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                            {opt.sub}
                          </Text>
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Modalidade de Participação</SectionTitle>
                  <SectionSub colors={colors}>
                    Selecione a cota ou modalidade para a qual deseja gerar o simulado.
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View style={{ gap: 8, marginBottom: 20 }}>
                    {cotas.map((c) => (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setCota(c)}
                        activeOpacity={0.8}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: 14,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: cota === c ? PRIMARY : colors.border,
                          backgroundColor: cota === c ? `${PRIMARY}10` : colors.card,
                        }}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontSize: 13,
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Local de Concorrência</SectionTitle>
                  <SectionSub colors={colors}>
                    Selecione a localidade para a qual deseja concorrer.
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View style={{ gap: 8, marginBottom: 20 }}>
                    {localidades.map((l) => (
                      <TouchableOpacity
                        key={l.id}
                        onPress={() => setLocalidade(l.id)}
                        activeOpacity={0.8}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: 14,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: localidade === l.id ? PRIMARY : colors.border,
                          backgroundColor: localidade === l.id ? `${PRIMARY}10` : colors.card,
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 13,
                              fontWeight: localidade === l.id ? '700' : '500',
                              color: localidade === l.id ? PRIMARY : colors.foreground,
                            }}
                          >
                            {l.city_name} — {l.state_code}
                          </Text>
                          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Tentativas Permitidas</SectionTitle>
                  <SectionSub colors={colors}>
                    Quantas vezes cada participante poderá responder este simulado?
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View
                    style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}
                  >
                    {ATTEMPTS_OPTIONS.map((opt) => (
                      <SelectionPill
                        colors={colors}
                        primary={PRIMARY}
                        key={String(opt.value)}
                        label={opt.label}
                        selected={attempts === opt.value}
                        onPress={() => setAttempts(opt.value)}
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
                <View style={{ gap: 0 }}>
                  <SectionTitle colors={colors}>Tempo Limite</SectionTitle>
                  <SectionSub colors={colors}>
                    Defina o tempo máximo para responder o simulado. Sem limite deixa o participante
                    responder no seu próprio ritmo.
                  </SectionSub>
                  <CargoBadge cargo={cargo} colors={colors} primary={PRIMARY} />

                  <View
                    style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}
                  >
                    {TIMELIMIT_OPTIONS.map((opt) => (
                      <SelectionPill
                        colors={colors}
                        primary={PRIMARY}
                        key={String(opt.value)}
                        label={opt.label}
                        selected={timelimit === opt.value}
                        onPress={() => setTimelimit(opt.value)}
                      />
                    ))}
                  </View>

                  {/* Summary of choices */}
                  <View
                    style={{
                      backgroundColor: colors.muted,
                      borderRadius: 12,
                      padding: 14,
                      gap: 6,
                      marginBottom: 20,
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
                      {
                        label: 'Visibilidade',
                        value: visibility === 'public' ? 'Público' : 'Privado',
                      },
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
                        <Text style={{ fontSize: 12, color: colors.mutedForeground, width: 100 }}>
                          {label}
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '600',
                            color: colors.foreground,
                            flex: 1,
                          }}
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
                    style={{ borderRadius: 12, overflow: 'hidden' }}
                  >
                    <LinearGradient
                      colors={['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: 48,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                      }}
                    >
                      <Brain size={18} color="#fff" />
                      <Text style={{ fontSize: 15, fontWeight: '700', color: '#fff' }}>
                        Gerar com IA
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}

              {/* ══ GENERATING STEP ══════════════════════════════════════════════════ */}
              {step === 'generating' && (
                <View style={{ alignItems: 'center', gap: 0, paddingTop: 8, paddingBottom: 16 }}>
                  {/* Animated avatar */}
                  <View
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: 28,
                      backgroundColor: PRIMARY,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 20,
                      shadowColor: PRIMARY,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.5,
                      shadowRadius: 20,
                      elevation: 8,
                    }}
                  >
                    <Brain size={44} color="white" />
                  </View>

                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: '800',
                      color: colors.foreground,
                      marginBottom: 6,
                    }}
                  >
                    Gerando simulado...
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.mutedForeground,
                      textAlign: 'center',
                      lineHeight: 20,
                      marginBottom: 24,
                    }}
                  >
                    {progressMsg}
                  </Text>

                  {/* Progress bar */}
                  <View style={{ width: '100%', marginBottom: 8 }}>
                    <View
                      style={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: colors.muted,
                        overflow: 'hidden',
                      }}
                    >
                      <View
                        style={{
                          height: '100%',
                          borderRadius: 3,
                          width: `${Math.round(progress * 100)}%`,
                          backgroundColor: PRIMARY,
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.mutedForeground,
                        textAlign: 'right',
                        marginTop: 4,
                      }}
                    >
                      {Math.round(progress * 100)}%
                    </Text>
                  </View>

                  {/* Phases list */}
                  <View style={{ width: '100%', gap: 6, marginTop: 12 }}>
                    {PHASES.map((phase, i) => {
                      const done = i < currentPhase;
                      const active = i === currentPhase;
                      return (
                        <View
                          key={i}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                            opacity: done ? 0.5 : active ? 1 : 0.3,
                          }}
                        >
                          <View
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 11,
                              backgroundColor: done ? '#16a34a' : active ? PRIMARY : colors.muted,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {done ? (
                              <CheckCircle size={13} color="white" />
                            ) : active ? (
                              <ActivityIndicator
                                size="small"
                                color="white"
                                style={{ transform: [{ scale: 0.6 }] }}
                              />
                            ) : (
                              <Text
                                style={{
                                  fontSize: 9,
                                  fontWeight: '700',
                                  color: colors.mutedForeground,
                                }}
                              >
                                {i + 1}
                              </Text>
                            )}
                          </View>
                          <Text
                            style={{
                              fontSize: 12,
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
                <View style={{ gap: 0, paddingTop: 8 }}>
                  {/* Success icon */}
                  <View style={{ alignItems: 'center', marginBottom: 20 }}>
                    <View
                      style={{
                        width: 84,
                        height: 84,
                        borderRadius: 42,
                        backgroundColor: isDark ? 'rgba(22,163,74,0.15)' : '#dcfce7',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckCircle size={46} color="#16a34a" />
                    </View>
                  </View>

                  <Text
                    style={{
                      fontSize: 22,
                      fontWeight: '800',
                      color: colors.foreground,
                      textAlign: 'center',
                      marginBottom: 6,
                    }}
                  >
                    Simulado criado!
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.mutedForeground,
                      textAlign: 'center',
                      lineHeight: 20,
                      marginBottom: 24,
                    }}
                  >
                    A IA analisou o edital e gerou o simulado com sucesso. Revise, publique e
                    compartilhe.
                  </Text>

                  {/* KPIs from report — show if available */}
                  {doneReport && (doneReport.total_questions || doneReport.generated_count) && (
                    <View
                      style={{
                        flexDirection: 'row',
                        borderRadius: 14,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: colors.border,
                        marginBottom: 16,
                      }}
                    >
                      {[
                        {
                          label: 'Questões',
                          value: String(
                            doneReport.total_questions ?? doneReport.generated_count ?? '—',
                          ),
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
                            paddingVertical: 14,
                            borderRightWidth: i < arr.length - 1 ? 1 : 0,
                            borderRightColor: colors.border,
                          }}
                        >
                          <Text
                            style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}
                          >
                            {value}
                          </Text>
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: '600',
                              color: colors.mutedForeground,
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              marginTop: 2,
                            }}
                          >
                            {label}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Cargo + Cota summary */}
                  <View
                    style={{
                      backgroundColor: colors.muted,
                      borderRadius: 12,
                      padding: 14,
                      gap: 6,
                      marginBottom: 24,
                    }}
                  >
                    {[
                      { label: 'Cargo', value: cargo },
                      { label: 'Modalidade', value: cota },
                      {
                        label: 'Visibilidade',
                        value: visibility === 'public' ? 'Público' : 'Privado',
                      },
                      {
                        label: 'Disponibilidade',
                        value: DURATION_OPTIONS.find((d) => d.key === duration)?.label ?? '—',
                      },
                    ].map(({ label, value }) => (
                      <View key={label} style={{ flexDirection: 'row', gap: 8 }}>
                        <Text style={{ fontSize: 12, color: colors.mutedForeground, width: 96 }}>
                          {label}
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '600',
                            color: colors.foreground,
                            flex: 1,
                          }}
                          numberOfLines={2}
                        >
                          {value}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Actions */}
                  <View style={{ gap: 10 }}>
                    <TouchableOpacity
                      onPress={() => {
                        handleClose();
                        router.push(`/simulados/${quizId}/informacoes` as any);
                      }}
                      activeOpacity={0.88}
                      style={{ borderRadius: 12, overflow: 'hidden' }}
                    >
                      <LinearGradient
                        colors={['hsl(258,90%,62%)', 'hsl(300,88%,60%)', 'hsl(324,92%,64%)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{
                          height: 48,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                        }}
                      >
                        <Eye size={17} color="#fff" />
                        <Text style={{ fontSize: 15, fontWeight: '700', color: '#fff' }}>
                          Ver Simulado
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <AppButton
                      variant="outline"
                      onPress={() => {
                        handleClose();
                        router.push(`/simulados/${quizId}/participar` as any);
                      }}
                      icon={({ size, color }) => <Play size={size} color={color} />}
                    >
                      Participar agora
                    </AppButton>
                  </View>
                </View>
              )}

              {/* ══ ERROR STEP ═══════════════════════════════════════════════════════ */}
              {step === 'error' && (
                <View style={{ alignItems: 'center', gap: 20, paddingVertical: 24 }}>
                  <View
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 42,
                      backgroundColor: isDark ? 'rgba(220,38,38,0.15)' : '#fee2e2',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AlertTriangle size={46} color="#dc2626" />
                  </View>
                  <View style={{ alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground }}>
                      Erro ao gerar
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: colors.mutedForeground,
                        textAlign: 'center',
                        lineHeight: 20,
                      }}
                    >
                      {errorMsg}
                    </Text>
                  </View>
                  <View style={{ width: '100%', gap: 10 }}>
                    <AppButton
                      onPress={reset}
                      icon={({ size, color }) => <RotateCcw size={size} color={color} />}
                    >
                      Tentar novamente
                    </AppButton>
                    <AppButton variant="outline" onPress={handleClose}>
                      Fechar
                    </AppButton>
                  </View>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
