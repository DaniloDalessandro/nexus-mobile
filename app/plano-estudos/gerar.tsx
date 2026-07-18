import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, Pressable, ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft, FileText, Upload, Check, ChevronRight, AlertCircle, Brain, X,
  Sparkles, Building2, Calendar, Clock, BookOpen,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { CargoConcurso, AnalyzeResult } from '@/types/studyPlan';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;

const MAX_PDF_MB = 20;
const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

type Step = 'upload' | 'analyzing' | 'select_cargo' | 'generating' | 'done' | 'error';

const STEP_META: Record<Exclude<Step, 'error'>, { label: string; index: number; total: number }> = {
  upload:       { label: 'Enviar edital',     index: 1, total: 3 },
  analyzing:    { label: 'Analisando IA',     index: 1, total: 3 },
  select_cargo: { label: 'Escolher cargo',   index: 2, total: 3 },
  generating:   { label: 'Gerando plano',    index: 3, total: 3 },
  done:         { label: 'Concluído',        index: 3, total: 3 },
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
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>('upload');
  const [pdfUri, setPdfUri]       = useState('');
  const [pdfName, setPdfName]     = useState('');
  const [pdfSize, setPdfSize]     = useState(0);
  const [analyzeJobId, setAnalyzeJobId] = useState('');
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [selectedCargo, setSelectedCargo] = useState('');
  const [planId, setPlanId]       = useState('');
  const [progress, setProgress]   = useState(0);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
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
  };

  // ── PDF pick ────────────────────────────────────────────────────────────────
  const pickPDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/octet-stream'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      // Validação de tamanho (asset.size pode ser null em alguns Androids)
      const size = asset.size ?? 0;
      if (size > MAX_PDF_BYTES) {
        Alert.alert(
          'Arquivo muito grande',
          `O edital tem ${formatBytes(size)}. O limite é ${MAX_PDF_MB} MB.`,
        );
        return;
      }

      setPdfUri(asset.uri);
      setPdfName(asset.name || 'edital.pdf');
      setPdfSize(size);
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo.');
    }
  };

  // ── Etapa 1 → 2: upload + analisar ─────────────────────────────────────────
  const startAnalyze = async () => {
    if (!pdfUri) return;
    setStep('analyzing');
    setProgress(0);
    setMessage('Enviando edital...');
    setError('');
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
      setError(e?.message ?? 'Erro ao gerar o plano.');
      setStep('error');
    }
  };

  const cancelProgress = () => {
    stopPolling();
    // volta para etapa relevante
    if (step === 'generating' && analyzeResult) {
      setStep('select_cargo');
    } else {
      setStep('upload');
    }
    setProgress(0);
    setMessage('');
  };

  // ── Renders ──────────────────────────────────────────────────────────────────
  const renderUpload = () => (
    <ScrollView
      contentContainerStyle={{ padding: 20, gap: 20 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Intro card */}
      <View style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 10,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{
            width: 38, height: 38, borderRadius: 12,
            backgroundColor: 'rgba(124,58,237,0.12)',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Sparkles size={18} color="#7c3aed" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
              Plano de estudos com IA
            </Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
              A IA lê o edital e monta um plano personalizado
            </Text>
          </View>
        </View>
        <Text style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 19 }}>
          Envie o PDF do edital. A IA identifica órgão, banca e cargos disponíveis,
          e gera um plano com disciplinas, tópicos e carga horária sugerida.
        </Text>
      </View>

      {/* Upload area */}
      <Pressable
        onPress={pickPDF}
        style={({ pressed }) => ({
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: pdfUri ? colors.primary : colors.border,
          borderRadius: 16,
          padding: 28,
          alignItems: 'center',
          gap: 12,
          backgroundColor: pdfUri ? `${colors.primary}10` : colors.muted,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        {pdfUri ? (
          <>
            <View style={{
              width: 56, height: 56, borderRadius: 14,
              backgroundColor: `${colors.primary}18`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <FileText size={28} color={colors.primary} strokeWidth={1.8} />
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text
                style={{ fontSize: 14, fontWeight: '700', color: colors.primary, textAlign: 'center' }}
                numberOfLines={1}
              >
                {pdfName}
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                {pdfSize ? formatBytes(pdfSize) : 'Pronto para enviar'} · Toque para trocar
              </Text>
            </View>
          </>
        ) : (
          <>
            <View style={{
              width: 56, height: 56, borderRadius: 14,
              backgroundColor: colors.card,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Upload size={28} color={colors.mutedForeground} strokeWidth={1.6} />
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>
                Selecionar PDF do edital
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                Apenas .pdf · até {MAX_PDF_MB} MB
              </Text>
            </View>
          </>
        )}
      </Pressable>

      {pdfUri ? (
        <Pressable
          onPress={startAnalyze}
          style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.88 : 1 })}
        >
          <LinearGradient
            colors={GRAD}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingVertical: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Brain size={18} color="white" strokeWidth={2} />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
              Analisar Edital com IA
            </Text>
          </LinearGradient>
        </Pressable>
      ) : null}
    </ScrollView>
  );

  const renderProgress = (label: string) => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 22 }}>
      <View style={{ position: 'relative' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>

      <View style={{ width: '100%', gap: 8 }}>
        <View style={{ height: 8, backgroundColor: colors.muted, borderRadius: 4, overflow: 'hidden' }}>
          <View style={{ width: `${progress}%`, height: '100%', backgroundColor: colors.primary, borderRadius: 4 }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.mutedForeground }}>{progress}%</Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{label}</Text>
        </View>
      </View>

      <View style={{ alignItems: 'center', gap: 6, paddingHorizontal: 12 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, textAlign: 'center' }}>
          {message || label}
        </Text>
        <Text style={{ fontSize: 12, color: colors.mutedForeground, textAlign: 'center' }}>
          Isso pode levar alguns segundos. Mantenha o app aberto.
        </Text>
      </View>

      <TouchableOpacity
        onPress={cancelProgress}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row', alignItems: 'center', gap: 6,
          paddingHorizontal: 16, paddingVertical: 10,
          borderRadius: 12, borderWidth: 1, borderColor: colors.border,
          backgroundColor: colors.card,
        }}
      >
        <X size={15} color={colors.mutedForeground} />
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.mutedForeground }}>
          Cancelar
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderSelectCargo = () => {
    const cargos = analyzeResult?.cargos ?? [];
    return (
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Resumo do edital */}
        {analyzeResult && (
          <View style={{
            backgroundColor: colors.muted,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
            gap: 8,
            marginBottom: 4,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Building2 size={14} color={colors.primary} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, flex: 1 }}>
                {analyzeResult.orgao || 'Órgão não identificado'}
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {analyzeResult.concurso || 'Concurso'}
            </Text>
            {analyzeResult.banca ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Banca:</Text>
                <Text style={{ fontSize: 11, fontWeight: '600', color: colors.foreground }}>
                  {analyzeResult.banca}
                </Text>
              </View>
            ) : null}
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground, flex: 1 }}>
            {cargos.length} {cargos.length === 1 ? 'cargo encontrado' : 'cargos encontrados'}
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
            Toque para selecionar
          </Text>
        </View>

        {cargos.map((c: CargoConcurso) => {
          const isSelected = selectedCargo === c.cargo;
          return (
            <Pressable
              key={c.cargo}
              onPress={() => setSelectedCargo(c.cargo)}
              style={({ pressed }) => ({
                borderWidth: 1.5,
                borderColor: isSelected ? colors.primary : colors.border,
                borderRadius: 14,
                padding: 14,
                gap: 8,
                backgroundColor: isSelected ? `${colors.primary}10` : colors.card,
                opacity: pressed ? 0.88 : 1,
              })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {/* Avatar por inicial */}
                <View style={{
                  width: 40, height: 40, borderRadius: 12,
                  backgroundColor: isSelected ? colors.primary : `${colors.primary}18`,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{
                    fontSize: 16, fontWeight: '800',
                    color: isSelected ? 'white' : colors.primary,
                  }}>
                    {cargoInitial(c.cargo)}
                  </Text>
                </View>

                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={2}>
                    {c.cargo}
                  </Text>
                  {c.escolaridade ? (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.escolaridade}</Text>
                  ) : null}
                </View>

                {isSelected && <Check size={18} color={colors.primary} strokeWidth={2.5} />}
              </View>

              {(c.salario || c.vagas_total || c.carga_horaria) && (
                <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', marginTop: 4, paddingLeft: 52 }}>
                  {c.salario ? (
                    <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '700' }}>{c.salario}</Text>
                  ) : null}
                  {c.vagas_total ? (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.vagas_total} vagas</Text>
                  ) : null}
                  {c.carga_horaria ? (
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.carga_horaria}</Text>
                  ) : null}
                </View>
              )}
            </Pressable>
          );
        })}

        {cargos.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 32, gap: 10 }}>
            <AlertCircle size={40} color={colors.mutedForeground} style={{ opacity: 0.4 }} />
            <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: 'center' }}>
              Nenhum cargo identificado. Tente outro edital.
            </Text>
          </View>
        ) : null}

        {selectedCargo && cargos.length > 0 ? (
          <Pressable
            onPress={startGenerate}
            style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.88 : 1, marginTop: 8 })}
          >
            <LinearGradient
              colors={GRAD}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                paddingVertical: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Brain size={18} color="white" strokeWidth={2} />
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                Gerar Plano de Estudos
              </Text>
            </LinearGradient>
          </Pressable>
        ) : null}
      </ScrollView>
    );
  };

  const renderDone = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 22 }}>
      <View style={{
        width: 88, height: 88, borderRadius: 44,
        backgroundColor: 'rgba(22,163,74,0.14)',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: 'rgba(22,163,74,0.22)',
      }}>
        <Check size={44} color="#16a34a" strokeWidth={2.5} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.foreground }}>
          Plano criado!
        </Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>
          Seu plano de estudos personalizado está pronto, com disciplinas, tópicos e
          sugestão de carga horária. Comece a estudar agora mesmo.
        </Text>
      </View>

      <View style={{
        flexDirection: 'row', gap: 24, paddingVertical: 16,
        paddingHorizontal: 20, borderRadius: 14,
        backgroundColor: colors.muted, borderWidth: 1, borderColor: colors.border,
      }}>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <BookOpen size={16} color={colors.primary} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.foreground }}>Plano</Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>personalizado</Text>
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Clock size={16} color={colors.primary} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.foreground }}>Carga</Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>sugerida</Text>
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Calendar size={16} color={colors.primary} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.foreground }}>Tópicos</Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>organizados</Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.replace(`/plano-estudos/${planId}` as any)}
        style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.88 : 1, width: '100%' })}
      >
        <LinearGradient
          colors={GRAD}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingVertical: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Ver Plano de Estudos</Text>
          <ChevronRight size={18} color="white" strokeWidth={2.5} />
        </LinearGradient>
      </Pressable>

      <TouchableOpacity
        onPress={() => router.replace('/plano-estudos' as any)}
        activeOpacity={0.7}
        style={{ padding: 8 }}
      >
        <Text style={{ fontSize: 13, color: colors.mutedForeground, fontWeight: '600' }}>
          Voltar para meus planos
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderError = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 }}>
      <View style={{
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(239,68,68,0.12)',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: 'rgba(239,68,68,0.18)',
      }}>
        <AlertCircle size={40} color="#dc2626" strokeWidth={2} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}>
          Ocorreu um erro
        </Text>
        <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>
          {error || 'Tente novamente.'}
        </Text>
      </View>
      <TouchableOpacity
        onPress={reset}
        activeOpacity={0.8}
        style={{
          backgroundColor: colors.primary,
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 32,
        }}
      >
        <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );

  const currentMeta = STEP_META[step as Exclude<Step, 'error'>];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={() => {
              if (step === 'analyzing' || step === 'generating') {
                Alert.alert(
                  'Cancelar processo?',
                  'A análise/geração em andamento será interrompida.',
                  [
                    { text: 'Continuar', style: 'cancel' },
                    { text: 'Cancelar', style: 'destructive', onPress: () => { stopPolling(); router.back(); } },
                  ],
                );
              } else {
                router.back();
              }
            }}
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>

          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
              Gerar Plano de Estudos
            </Text>
            {currentMeta && (
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600' }}>
                Etapa {currentMeta.index} de {currentMeta.total} · {currentMeta.label}
              </Text>
            )}
          </View>
        </View>

        {/* Step indicator dots */}
        {currentMeta && step !== 'error' && (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
            {[1, 2, 3].map((i) => {
              const active = i === currentMeta.index;
              const done = i < currentMeta.index;
              return (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: active
                      ? 'rgba(255,255,255,0.95)'
                      : done
                        ? 'rgba(255,255,255,0.55)'
                        : 'rgba(255,255,255,0.18)',
                  }}
                />
              );
            })}
          </View>
        )}
      </LinearGradient>

      {/* Content */}
      <View style={{ flex: 1 }}>
        {step === 'upload'         && renderUpload()}
        {step === 'analyzing'      && renderProgress('Analisando o edital com IA...')}
        {step === 'select_cargo'   && renderSelectCargo()}
        {step === 'generating'     && renderProgress('Gerando plano personalizado...')}
        {step === 'done'           && renderDone()}
        {step === 'error'          && renderError()}
      </View>
    </View>
  );
}