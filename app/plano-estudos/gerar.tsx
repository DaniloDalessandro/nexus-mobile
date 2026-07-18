import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, Pressable, ActivityIndicator, TouchableOpacity, Alert,
  LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft, FileText, Upload, Check, ChevronRight, AlertCircle, Brain, X,
  Sparkles, Building2, Calendar, Clock, BookOpen, XCircle, CheckCircle2,
  Layers,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { CargoConcurso, AnalyzeResult } from '@/types/studyPlan';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;

const MAX_PDF_MB = 20;
const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

// Habilita LayoutAnimation no Android (precisa ser chamado uma vez)
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const BENEFITS = [
  { icon: Building2, label: 'Identifica banca e órgão' },
  { icon: Layers,    label: 'Extrai cargos automaticamente' },
  { icon: BookOpen,  label: 'Gera disciplinas e tópicos' },
  { icon: Calendar,  label: 'Sugere cronograma personalizado' },
] as const;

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
  const [pickError, setPickError] = useState('');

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
    setPickError('');
  };

  const animateLayout = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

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

      // Validação de extensão / mime type
      const nameLower = (asset.name ?? '').toLowerCase();
      const mimeOk = (asset.mimeType ?? '').includes('pdf');
      const extOk = nameLower.endsWith('.pdf');
      if (!mimeOk && !extOk) {
        animateLayout();
        setPickError('Formato não suportado. Selecione um arquivo .pdf.');
        return;
      }

      // Validação de tamanho (asset.size pode ser null em alguns Androids)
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
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24, gap: 18 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Intro / Hero card */}
        <View style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          padding: 18,
          borderWidth: 1,
          borderColor: colors.border,
          gap: 14,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 3,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LinearGradient
              colors={['#7c3aed', '#a855f7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 46, height: 46, borderRadius: 14,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Sparkles size={22} color="white" strokeWidth={2.2} />
            </LinearGradient>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.foreground, letterSpacing: -0.2 }}>
                Plano de estudos com IA
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                A IA lê o edital e monta um plano personalizado
              </Text>
            </View>
          </View>

          <Text style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 19 }}>
            Envie o PDF do edital do concurso. Em poucos segundos a IA identifica os
            cargos disponíveis e gera um plano com disciplinas, tópicos e carga
            horária sugerida.
          </Text>

          {/* Benefits chips */}
          <View style={{ gap: 8, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border }}>
            {BENEFITS.map((b, i) => {
              const Icon = b.icon;
              return (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8 }}>
                  <View style={{
                    width: 28, height: 28, borderRadius: 8,
                    backgroundColor: 'rgba(124,58,237,0.10)',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={14} color="#7c3aed" strokeWidth={2.2} />
                  </View>
                  <Text style={{ flex: 1, fontSize: 13, fontWeight: '600', color: colors.foreground }}>
                    {b.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Drop zone OR File card */}
        {pdfUri ? (
          <View
            style={{
              borderRadius: 18,
              borderWidth: 1.5,
              borderColor: `${colors.primary}40`,
              backgroundColor: colors.card,
              padding: 16,
              gap: 12,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 12,
              elevation: 2,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {/* PDF icon */}
              <LinearGradient
                colors={['#7c3aed', '#a855f7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 52, height: 52, borderRadius: 14,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <FileText size={26} color="white" strokeWidth={2} />
              </LinearGradient>

              <View style={{ flex: 1, gap: 3 }}>
                <Text
                  style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}
                  numberOfLines={2}
                >
                  {pdfName}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                    {pdfSize ? formatBytes(pdfSize) : 'Pronto'}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>·</Text>
                  <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '700' }}>PDF</Text>
                </View>
              </View>

              {/* Success indicator */}
              <View style={{
                width: 30, height: 30, borderRadius: 15,
                backgroundColor: 'rgba(22,163,74,0.14)',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckCircle2 size={18} color="#16a34a" strokeWidth={2.4} />
              </View>
            </View>

            {/* Action buttons */}
            <View style={{ flexDirection: 'row', gap: 10, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border }}>
              <TouchableOpacity
                onPress={pickPDF}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Trocar arquivo"
                style={{
                  flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                  paddingVertical: 11, borderRadius: 12,
                  backgroundColor: `${colors.primary}10`,
                }}
              >
                <Upload size={15} color={colors.primary} strokeWidth={2.2} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>Trocar arquivo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={removeFile}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Remover arquivo"
                style={{
                  flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                  paddingVertical: 11, borderRadius: 12,
                  backgroundColor: 'rgba(239,68,68,0.08)',
                }}
              >
                <XCircle size={15} color="#dc2626" strokeWidth={2.2} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#dc2626' }}>Remover</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={pickPDF}
            accessibilityRole="button"
            accessibilityLabel="Selecionar PDF do edital"
            style={({ pressed }) => ({
              borderWidth: 2,
              borderStyle: 'dashed',
              borderColor: pressed ? colors.primary : colors.border,
              borderRadius: 20,
              paddingVertical: 36,
              paddingHorizontal: 24,
              alignItems: 'center',
              gap: 14,
              backgroundColor: pressed ? `${colors.primary}08` : colors.muted,
              opacity: pressed ? 0.92 : 1,
            })}
          >
            <View style={{
              width: 72, height: 72, borderRadius: 22,
              backgroundColor: colors.card,
              alignItems: 'center', justifyContent: 'center',
              borderWidth: 1, borderColor: colors.border,
              shadowColor: '#7c3aed',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.12,
              shadowRadius: 14,
              elevation: 3,
            }}>
              <Upload size={32} color={colors.primary} strokeWidth={2} />
            </View>

            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground, letterSpacing: -0.2 }}>
                Selecionar PDF do edital
              </Text>
              <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', lineHeight: 18 }}>
                Toque para escolher o arquivo do edital
              </Text>
            </View>

            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 6,
              paddingHorizontal: 12, paddingVertical: 5,
              borderRadius: 999, backgroundColor: colors.card,
              borderWidth: 1, borderColor: colors.border,
            }}>
              <FileText size={12} color={colors.mutedForeground} />
              <Text style={{ fontSize: 11, fontWeight: '600', color: colors.mutedForeground }}>
                PDF · até {MAX_PDF_MB} MB
              </Text>
            </View>
          </Pressable>
        )}

        {/* Inline error */}
        {pickError ? (
          <View style={{
            flexDirection: 'row', alignItems: 'flex-start', gap: 10,
            padding: 14, borderRadius: 12,
            backgroundColor: 'rgba(239,68,68,0.08)',
            borderWidth: 1, borderColor: 'rgba(239,68,68,0.22)',
          }}>
            <AlertCircle size={18} color="#dc2626" style={{ marginTop: 1, flexShrink: 0 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#dc2626' }}>
                Não foi possível usar este arquivo
              </Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2, lineHeight: 17 }}>
                {pickError}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => { animateLayout(); setPickError(''); }}
              hitSlop={8}
              activeOpacity={0.6}
            >
              <X size={15} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      {/* Fixed footer "Continuar" button */}
      <View style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: insets.bottom + 12,
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}>
        <Pressable
          onPress={pdfUri ? startAnalyze : undefined}
          disabled={!pdfUri}
          accessibilityRole="button"
          accessibilityLabel="Continuar para análise do edital"
          accessibilityState={{ disabled: !pdfUri }}
          style={({ pressed }) => ({
            borderRadius: 14,
            overflow: 'hidden',
            opacity: !pdfUri ? 0.5 : pressed ? 0.88 : 1,
          })}
        >
          <LinearGradient
            colors={pdfUri ? GRAD : [colors.muted, colors.muted]}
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
            <Text style={{ color: pdfUri ? 'white' : colors.mutedForeground, fontWeight: '700', fontSize: 16 }}>
              Continuar
            </Text>
            <ChevronRight size={18} color={pdfUri ? 'white' : colors.mutedForeground} strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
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