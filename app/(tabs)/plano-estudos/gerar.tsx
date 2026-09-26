import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton, goBackSafe } from '@/components/layout/BackButton';
import {
  FileText,
  Upload,
  Check,
  AlertCircle,
  Brain,
  X,
  Sparkles,
  Building2,
  Calendar,
  Clock,
  BookOpen,
  XCircle,
  CheckCircle2,
  Layers,
  ChevronRight,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AppDialog } from '@/components/ui/AppDialog';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { CargoConcurso, AnalyzeResult } from '@/types/studyPlan';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

const MAX_PDF_MB = 20;
const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Benefits shown at the bottom of the upload step
const BENEFITS = [
  {
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.12)',
    label: 'Analisa o edital e monta um cronograma por disciplina',
  },
  {
    color: '#2563eb',
    bg: 'rgba(37,99,235,0.12)',
    label: 'Prioriza o conteúdo com maior peso na prova',
  },
  {
    color: '#16a34a',
    bg: 'rgba(22,163,74,0.12)',
    label: 'Distribui a carga horária semanal de forma equilibrada',
  },
  { color: '#0891b2', bg: 'rgba(8,145,178,0.12)', label: 'Plano pronto para seguir em minutos' },
] as const;

type Step = 'upload' | 'analyzing' | 'select_cargo' | 'generating' | 'done' | 'error';

const STEP_SUBTITLE: Record<Exclude<Step, 'error'>, string> = {
  upload: 'Faça o upload do edital em PDF',
  analyzing: 'Analisando o edital com IA...',
  select_cargo: 'Escolha o cargo para o plano',
  generating: 'Gerando seu plano personalizado...',
  done: 'Plano de estudos criado!',
};

const STEP_INDEX: Record<Exclude<Step, 'error'>, number> = {
  upload: 1,
  analyzing: 1,
  select_cargo: 2,
  generating: 3,
  done: 3,
};

function formatBytes(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cargoInitial(cargo: string): string {
  return cargo?.trim()?.[0]?.toUpperCase() ?? '?';
}

export default function GerarPlanoScreen() {
  const { colors, isDark } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [cancelDialog, setCancelDialog] = useState(false);
  const [step, setStep] = useState<Step>('upload');
  const [pdfUri, setPdfUri] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [pdfSize, setPdfSize] = useState(0);
  const [analyzeJobId, setAnalyzeJobId] = useState('');
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [selectedCargo, setSelectedCargo] = useState('');
  const [planId, setPlanId] = useState('');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pickError, setPickError] = useState('');

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const reset = () => {
    stopPolling();
    setStep('upload');
    setPdfUri('');
    setPdfName('');
    setPdfSize(0);
    setAnalyzeJobId('');
    setAnalyzeResult(null);
    setSelectedCargo('');
    setPlanId('');
    setProgress(0);
    setMessage('');
    setError('');
    setPickError('');
  };

  const animateLayout = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

  const removeFile = () => {
    animateLayout();
    setPdfUri('');
    setPdfName('');
    setPdfSize(0);
    setPickError('');
  };

  // ── PDF pick ────────────────────────────────────────────────────────────────
  const pickPDF = async () => {
    setPickError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/octet-stream'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      const nameLower = (asset.name ?? '').toLowerCase();
      const mimeOk = (asset.mimeType ?? '').includes('pdf');
      const extOk = nameLower.endsWith('.pdf');
      if (!mimeOk && !extOk) {
        animateLayout();
        setPickError('Formato não suportado. Selecione um arquivo .pdf.');
        return;
      }

      const size = asset.size ?? 0;
      if (size && size > MAX_PDF_BYTES) {
        animateLayout();
        setPickError(`Arquivo muito grande (${formatBytes(size)}). O limite é ${MAX_PDF_MB} MB.`);
        return;
      }

      animateLayout();
      setPdfUri(asset.uri);
      setPdfName(asset.name || 'edital.pdf');
      setPdfSize(size);
    } catch {
      animateLayout();
      setPickError('Não foi possível acessar o arquivo. Tente novamente.');
    }
  };

  // ── Etapa 1 → 2: upload + analisar ─────────────────────────────────────────
  const startAnalyze = async () => {
    if (!pdfUri) return;
    setStep('analyzing');
    setProgress(0);
    setMessage('Enviando edital...');
    setError('');
    setPickError('');
    stopPolling();

    try {
      const { job_id } = await StudyPlanAPI.analyzeEdital({
        uri: pdfUri,
        name: pdfName || 'edital.pdf',
        type: 'application/pdf',
      });
      setAnalyzeJobId(job_id);

      pollRef.current = setInterval(async () => {
        try {
          const job = await StudyPlanAPI.analyzeStatus(job_id);
          const pct = Math.max(0, Math.min(100, job.progress ?? 0));
          setProgress(pct);
          setMessage(job.message ?? '');
          if (job.status === 'done' && job.result) {
            stopPolling();
            setAnalyzeResult(job.result);
            setStep('select_cargo');
          } else if (job.status === 'error') {
            stopPolling();
            setError(job.error ?? 'Erro ao analisar o edital.');
            setStep('error');
          }
        } catch (e: any) {
          stopPolling();
          setError(e?.message ?? 'Falha ao checar status do job.');
          setStep('error');
        }
      }, 2000);
    } catch (e: any) {
      if (e?.status === 403) {
        router.push('/paywall' as any);
        return;
      }
      setError(e?.message ?? 'Erro ao enviar o edital.');
      setStep('error');
    }
  };

  // ── Etapa 3 → 4: gerar plano ────────────────────────────────────────────────
  const startGenerate = async () => {
    if (!selectedCargo || !analyzeJobId) return;
    setStep('generating');
    setProgress(0);
    setMessage('Iniciando geração do plano...');
    setError('');
    stopPolling();

    try {
      const { job_id } = await StudyPlanAPI.generate(analyzeJobId, selectedCargo);

      pollRef.current = setInterval(async () => {
        try {
          const job = await StudyPlanAPI.generateStatus(job_id);
          const pct = Math.max(0, Math.min(100, job.progress ?? 0));
          setProgress(pct);
          setMessage(job.message ?? '');
          if (job.status === 'done' && job.plan_id) {
            stopPolling();
            setPlanId(job.plan_id);
            setStep('done');
          } else if (job.status === 'error') {
            stopPolling();
            setError(job.error ?? 'Erro ao gerar o plano.');
            setStep('error');
          }
        } catch (e: any) {
          stopPolling();
          setError(e?.message ?? 'Falha ao checar status da geração.');
          setStep('error');
        }
      }, 2000);
    } catch (e: any) {
      if (e?.status === 403) {
        router.push('/paywall' as any);
        return;
      }
      setError(e?.message ?? 'Erro ao gerar o plano.');
      setStep('error');
    }
  };

  const cancelProgress = () => {
    stopPolling();
    if (step === 'generating' && analyzeResult) {
      setStep('select_cargo');
    } else {
      setStep('upload');
    }
    setProgress(0);
    setMessage('');
  };

  // ── STEP 1: Upload ──────────────────────────────────────────────────────────
  const renderUpload = () => (
    <ScrollView
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 16 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Drop zone / File card */}
      {pdfUri ? (
        /* ── Arquivo selecionado ── */
        <View
          style={{
            borderRadius: 16,
            borderWidth: 1.5,
            borderColor: `${colors.primary}50`,
            backgroundColor: colors.card,
            padding: 16,
            gap: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.06,
            shadowRadius: 10,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LinearGradient
              colors={['#7c3aed', '#a855f7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={24} color="white" strokeWidth={2} />
            </LinearGradient>

            <View style={{ flex: 1, gap: 3 }}>
              <Text
                style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}
                numberOfLines={2}
              >
                {pdfName}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {pdfSize > 0 && (
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                    {formatBytes(pdfSize)}
                  </Text>
                )}
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>·</Text>
                <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '700' }}>PDF</Text>
              </View>
            </View>

            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: 'rgba(22,163,74,0.14)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={16} color="#16a34a" strokeWidth={2.4} />
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              paddingTop: 4,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <TouchableOpacity
              onPress={pickPDF}
              activeOpacity={0.75}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: `${colors.primary}10`,
              }}
            >
              <Upload size={14} color={colors.primary} strokeWidth={2.2} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>
                Trocar arquivo
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={removeFile}
              activeOpacity={0.75}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: 'rgba(239,68,68,0.08)',
              }}
            >
              <XCircle size={14} color="#dc2626" strokeWidth={2.2} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#dc2626' }}>Remover</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Drop zone — borda dashed roxa via wrapper View (Android não suporta borderRadius+dashed juntos) */
        <TouchableOpacity
          onPress={pickPDF}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Selecionar PDF do edital"
          style={{
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              borderWidth: 2,
              borderStyle: 'dashed',
              borderColor: isDark ? 'rgba(124,58,237,0.55)' : 'rgba(124,58,237,0.5)',
              borderRadius: 16,
              paddingVertical: 40,
              paddingHorizontal: 24,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              backgroundColor: isDark ? 'rgba(124,58,237,0.06)' : 'rgba(124,58,237,0.04)',
            }}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Upload
                size={40}
                color={isDark ? 'rgba(255,255,255,0.45)' : '#8b6fbf'}
                strokeWidth={1.4}
              />
            </View>

            <View style={{ alignItems: 'center', gap: 6 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: colors.foreground,
                  letterSpacing: -0.3,
                  textAlign: 'center',
                }}
              >
                Arraste o edital aqui
              </Text>
              <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center' }}>
                ou toque para selecionar · apenas PDF
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}

      {/* Inline error */}
      {pickError ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 10,
            padding: 14,
            borderRadius: 12,
            backgroundColor: 'rgba(239,68,68,0.08)',
            borderWidth: 1,
            borderColor: 'rgba(239,68,68,0.22)',
          }}
        >
          <AlertCircle size={17} color="#dc2626" style={{ marginTop: 1, flexShrink: 0 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#dc2626' }}>
              Não foi possível usar este arquivo
            </Text>
            <Text
              style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2, lineHeight: 17 }}
            >
              {pickError}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              animateLayout();
              setPickError('');
            }}
            hitSlop={8}
            activeOpacity={0.6}
          >
            <X size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Analisar Edital button */}
      <TouchableOpacity
        onPress={pdfUri ? startAnalyze : undefined}
        disabled={!pdfUri}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel="Analisar edital"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          borderRadius: 14,
          paddingVertical: 15,
          backgroundColor: pdfUri
            ? isDark
              ? 'rgba(124,58,237,0.85)'
              : '#7c3aed'
            : isDark
              ? 'rgba(255,255,255,0.08)'
              : '#e9e8f0',
          opacity: pdfUri ? 1 : 0.7,
        }}
      >
        <Sparkles size={17} color={pdfUri ? '#fff' : colors.mutedForeground} strokeWidth={2} />
        <Text
          style={{
            fontSize: 15,
            fontWeight: '700',
            color: pdfUri ? '#fff' : colors.mutedForeground,
            letterSpacing: -0.1,
          }}
        >
          Analisar Edital
        </Text>
      </TouchableOpacity>

      {/* "O QUE A IA FAZ POR VOCÊ" */}
      <View style={{ marginTop: 4, gap: 12 }}>
        <Text
          style={{
            fontSize: 11,
            fontWeight: '700',
            color: colors.mutedForeground,
            letterSpacing: 0.8,
            textTransform: 'uppercase',
          }}
        >
          O que a IA faz por você
        </Text>

        {BENEFITS.map((b, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                backgroundColor: b.bg,
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {i === 0 && <BookOpen size={15} color={b.color} strokeWidth={2} />}
              {i === 1 && <Layers size={15} color={b.color} strokeWidth={2} />}
              {i === 2 && <Clock size={15} color={b.color} strokeWidth={2} />}
              {i === 3 && <Calendar size={15} color={b.color} strokeWidth={2} />}
            </View>
            <Text style={{ flex: 1, fontSize: 13, color: colors.foreground, lineHeight: 18 }}>
              {b.label}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  // ── STEP 2/4: Progresso (analyzing / generating) ────────────────────────────
  const renderProgress = (label: string) => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 28 }}>
      {/* Spinner com anel gradiente */}
      <View
        style={{
          position: 'relative',
          width: 80,
          height: 80,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: `${colors.primary}12`,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: `${colors.primary}20`,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>

      {/* Mensagem */}
      <View style={{ alignItems: 'center', gap: 8, width: '100%' }}>
        <Text
          style={{
            fontSize: 17,
            fontWeight: '800',
            color: colors.foreground,
            textAlign: 'center',
            letterSpacing: -0.2,
          }}
        >
          {message || label}
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: colors.mutedForeground,
            textAlign: 'center',
            lineHeight: 19,
          }}
        >
          Isso pode levar alguns segundos.{'\n'}Mantenha o app aberto.
        </Text>
      </View>

      {/* Progress bar */}
      <View style={{ width: '100%', gap: 8 }}>
        <View
          style={{ height: 6, backgroundColor: colors.muted, borderRadius: 3, overflow: 'hidden' }}
        >
          <LinearGradient
            colors={['hsl(252,72%,50%)', 'hsl(322,82%,56%)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: `${Math.max(progress, 4)}%`, height: '100%', borderRadius: 3 }}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>
            {progress}%
          </Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{label}</Text>
        </View>
      </View>

      {/* Cancelar */}
      <TouchableOpacity
        onPress={cancelProgress}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 20,
          paddingVertical: 10,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }}
      >
        <X size={14} color={colors.mutedForeground} />
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground }}>
          Cancelar
        </Text>
      </TouchableOpacity>
    </View>
  );

  // ── STEP 3: Selecionar Cargo ─────────────────────────────────────────────────
  const renderSelectCargo = () => {
    const cargos = analyzeResult?.cargos ?? [];
    return (
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Resumo do edital */}
        {analyzeResult && (
          <View
            style={{
              borderRadius: 14,
              padding: 14,
              gap: 8,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 4,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: `${colors.primary}12`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Building2 size={15} color={colors.primary} strokeWidth={2} />
              </View>
              <Text
                style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, flex: 1 }}
                numberOfLines={1}
              >
                {analyzeResult.orgao || 'Órgão não identificado'}
              </Text>
            </View>
            {!!analyzeResult.concurso && (
              <Text style={{ fontSize: 12, color: colors.mutedForeground, lineHeight: 17 }}>
                {analyzeResult.concurso}
              </Text>
            )}
            {!!analyzeResult.banca && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Banca:</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.foreground }}>
                  {analyzeResult.banca}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, flex: 1 }}>
            {cargos.length} {cargos.length === 1 ? 'cargo encontrado' : 'cargos encontrados'}
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Toque para selecionar</Text>
        </View>

        {cargos.map((c: CargoConcurso) => {
          const isSelected = selectedCargo === c.cargo;
          return (
            <TouchableOpacity
              key={c.cargo}
              onPress={() => setSelectedCargo(c.cargo)}
              activeOpacity={0.8}
              style={{
                borderWidth: 1.5,
                borderColor: isSelected ? colors.primary : colors.border,
                borderRadius: 14,
                padding: 14,
                gap: 8,
                backgroundColor: isSelected ? `${colors.primary}0D` : colors.card,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: isSelected ? colors.primary : `${colors.primary}15`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '800',
                      color: isSelected ? 'white' : colors.primary,
                    }}
                  >
                    {cargoInitial(c.cargo)}
                  </Text>
                </View>

                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}
                    numberOfLines={2}
                  >
                    {c.cargo}
                  </Text>
                  {!!c.escolaridade && (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      {c.escolaridade}
                    </Text>
                  )}
                </View>

                {isSelected && <Check size={18} color={colors.primary} strokeWidth={2.5} />}
              </View>

              {(c.salario || c.vagas_total || c.carga_horaria) && (
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    flexWrap: 'wrap',
                    paddingLeft: 52,
                    marginTop: 2,
                  }}
                >
                  {!!c.salario && (
                    <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '700' }}>
                      {c.salario}
                    </Text>
                  )}
                  {!!c.vagas_total && (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      {c.vagas_total} vagas
                    </Text>
                  )}
                  {!!c.carga_horaria && (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                      {c.carga_horaria}
                    </Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {cargos.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                backgroundColor: colors.muted,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertCircle size={30} color={colors.mutedForeground} />
            </View>
            <Text
              style={{
                fontSize: 14,
                color: colors.mutedForeground,
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              Nenhum cargo identificado.{'\n'}Tente com outro edital.
            </Text>
          </View>
        )}

        {selectedCargo && cargos.length > 0 && (
          <TouchableOpacity
            onPress={startGenerate}
            activeOpacity={0.85}
            style={{ borderRadius: 14, overflow: 'hidden', marginTop: 8 }}
          >
            <LinearGradient
              colors={GRAD}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: 15,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Brain size={18} color="white" strokeWidth={2} />
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>
                Gerar Plano de Estudos
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </ScrollView>
    );
  };

  // ── STEP 5: Concluído ────────────────────────────────────────────────────────
  const renderDone = () => (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        gap: 24,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Success icon */}
      <View
        style={{
          width: 88,
          height: 88,
          borderRadius: 44,
          backgroundColor: 'rgba(22,163,74,0.12)',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 3,
          borderColor: 'rgba(22,163,74,0.2)',
        }}
      >
        <Check size={44} color="#16a34a" strokeWidth={2.5} />
      </View>

      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text
          style={{
            fontSize: 22,
            fontWeight: '800',
            color: colors.foreground,
            textAlign: 'center',
            letterSpacing: -0.3,
          }}
        >
          Plano criado!
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.mutedForeground,
            textAlign: 'center',
            lineHeight: 21,
          }}
        >
          Seu plano de estudos personalizado está pronto, com disciplinas, tópicos e carga horária
          sugerida.
        </Text>
      </View>

      {/* KPIs */}
      <View
        style={{
          flexDirection: 'row',
          gap: 0,
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 16,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          width: '100%',
        }}
      >
        {[
          { icon: BookOpen, label: 'Plano', sub: 'personalizado' },
          { icon: Clock, label: 'Carga', sub: 'sugerida' },
          { icon: Calendar, label: 'Tópicos', sub: 'organizados' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <View
              key={i}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 4,
                borderRightWidth: i < 2 ? 1 : 0,
                borderRightColor: colors.border,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: `${colors.primary}12`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={15} color={colors.primary} strokeWidth={2} />
              </View>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.foreground }}>
                {item.label}
              </Text>
              <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{item.sub}</Text>
            </View>
          );
        })}
      </View>

      {/* CTA */}
      <TouchableOpacity
        onPress={() => router.replace(`/plano-estudos/${planId}` as any)}
        activeOpacity={0.85}
        style={{ borderRadius: 14, overflow: 'hidden', width: '100%' }}
      >
        <LinearGradient
          colors={GRAD}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            paddingVertical: 15,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>
            Ver Plano de Estudos
          </Text>
          <ChevronRight size={18} color="white" strokeWidth={2.5} />
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.replace('/(tabs)/planos' as any)}
        activeOpacity={0.7}
        style={{ padding: 8 }}
      >
        <Text style={{ fontSize: 13, color: colors.mutedForeground, fontWeight: '600' }}>
          Voltar para meus planos
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // ── Erro ────────────────────────────────────────────────────────────────────
  const renderError = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 }}>
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: 'rgba(239,68,68,0.10)',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: 'rgba(239,68,68,0.18)',
        }}
      >
        <AlertCircle size={40} color="#dc2626" strokeWidth={2} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}>
          Ocorreu um erro
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: colors.mutedForeground,
            textAlign: 'center',
            lineHeight: 20,
          }}
        >
          {error || 'Tente novamente.'}
        </Text>
      </View>
      <TouchableOpacity
        onPress={reset}
        activeOpacity={0.8}
        style={{ borderRadius: 14, overflow: 'hidden' }}
      >
        <LinearGradient
          colors={GRAD}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            paddingVertical: 14,
            paddingHorizontal: 32,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Tentar novamente</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const subtitle = STEP_SUBTITLE[step as Exclude<Step, 'error'>] ?? '';
  const stepIndex = STEP_INDEX[step as Exclude<Step, 'error'>] ?? 1;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Header ── */}
      <LinearGradient
        colors={GRAD}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <BackButton
            variant="gradient"
            fallbackHref="/(tabs)/planos"
            onPress={() => {
              const goBack = () => goBackSafe('/(tabs)/planos');
              if (step === 'analyzing' || step === 'generating') {
                setCancelDialog(true);
              } else {
                goBack();
              }
            }}
          />

          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{ fontSize: 17, fontWeight: '800', color: 'white', letterSpacing: -0.3 }}
              numberOfLines={1}
            >
              Gerar Plano de Estudos com IA
            </Text>
            {subtitle ? (
              <Text
                style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', fontWeight: '500' }}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Progress bar — 3 segmentos */}
        {step !== 'error' && (
          <View style={{ flexDirection: 'row', gap: 5, marginTop: 14 }}>
            {[1, 2, 3].map((i) => {
              const active = i === stepIndex;
              const done = i < stepIndex;
              return (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: active
                      ? 'rgba(255,255,255,0.95)'
                      : done
                        ? 'rgba(255,255,255,0.5)'
                        : 'rgba(255,255,255,0.18)',
                  }}
                />
              );
            })}
          </View>
        )}
      </LinearGradient>

      {/* ── Content ── */}
      <View style={{ flex: 1 }}>
        {step === 'upload' && renderUpload()}
        {step === 'analyzing' && renderProgress('Analisando o edital com IA...')}
        {step === 'select_cargo' && renderSelectCargo()}
        {step === 'generating' && renderProgress('Gerando plano personalizado...')}
        {step === 'done' && renderDone()}
        {step === 'error' && renderError()}
      </View>

      <AppDialog
        visible={cancelDialog}
        title="Cancelar processo?"
        message="A análise/geração em andamento será interrompida."
        confirmLabel="Cancelar processo"
        cancelLabel="Continuar"
        destructive
        onConfirm={() => {
          setCancelDialog(false);
          stopPolling();
          goBackSafe('/plano-estudos');
        }}
        onDismiss={() => setCancelDialog(false)}
      />
    </View>
  );
}
