import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, Pressable, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, FileText, Upload, Check, ChevronRight, AlertCircle, Brain } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StudyPlanAPI } from '@/api/studyPlan';
import type { CargoConcurso, AnalyzeResult } from '@/types/studyPlan';

const GRAD = ['hsl(252,72%,30%)', 'hsl(272,68%,40%)', 'hsl(300,74%,48%)', 'hsl(322,82%,56%)'] as const;

type Step = 'upload' | 'analyzing' | 'select_cargo' | 'generating' | 'done' | 'error';

export default function GerarPlanoScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>('upload');
  const [pdfUri, setPdfUri]     = useState<string>('');
  const [pdfName, setPdfName]   = useState<string>('');
  const [analyzeJobId, setAnalyzeJobId] = useState<string>('');
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [selectedCargo, setSelectedCargo] = useState<string>('');
  const [genJobId, setGenJobId] = useState<string>('');
  const [planId, setPlanId]     = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  // ── PDF pick ────────────────────────────────────────────────────────────────
  const pickPDF = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setPdfUri(asset.uri);
    setPdfName(asset.name);
  };

  // ── Etapa 1 → 2: upload + analisar ─────────────────────────────────────────
  const startAnalyze = async () => {
    if (!pdfUri) return;
    setStep('analyzing');
    setProgress(0);
    setMessage('Enviando edital...');
    setError('');
    try {
      const { job_id } = await StudyPlanAPI.analyzeEdital(pdfUri, pdfName);
      setAnalyzeJobId(job_id);
      pollRef.current = setInterval(async () => {
        const job = await StudyPlanAPI.analyzeStatus(job_id);
        setProgress(job.progress);
        setMessage(job.message);
        if (job.status === 'done' && job.result) {
          clearInterval(pollRef.current!);
          setAnalyzeResult(job.result);
          setStep('select_cargo');
        } else if (job.status === 'error') {
          clearInterval(pollRef.current!);
          setError(job.error ?? 'Erro ao analisar o edital.');
          setStep('error');
        }
      }, 2000);
    } catch (e: any) {
      setError(e?.response?.data?.error ?? 'Erro ao enviar o edital.');
      setStep('error');
    }
  };

  // ── Etapa 3 → 4: gerar plano ────────────────────────────────────────────────
  const startGenerate = async () => {
    if (!selectedCargo || !analyzeJobId) return;
    setStep('generating');
    setProgress(0);
    setMessage('Iniciando geração do plano...');
    try {
      const { job_id } = await StudyPlanAPI.generatePlan(analyzeJobId, selectedCargo);
      setGenJobId(job_id);
      pollRef.current = setInterval(async () => {
        const job = await StudyPlanAPI.generateStatus(job_id);
        setProgress(job.progress);
        setMessage(job.message);
        if (job.status === 'done' && job.plan_id) {
          clearInterval(pollRef.current!);
          setPlanId(job.plan_id);
          setStep('done');
        } else if (job.status === 'error') {
          clearInterval(pollRef.current!);
          setError(job.error ?? 'Erro ao gerar o plano.');
          setStep('error');
        }
      }, 2000);
    } catch (e: any) {
      setError(e?.response?.data?.error ?? 'Erro ao gerar o plano.');
      setStep('error');
    }
  };

  // ── Renders ──────────────────────────────────────────────────────────────────
  const renderUpload = () => (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <Text style={{ fontSize: 15, color: colors.mutedForeground, lineHeight: 22 }}>
        Envie o PDF do edital do concurso. A IA irá identificar os cargos disponíveis e gerar um plano de estudos personalizado.
      </Text>

      <Pressable
        onPress={pickPDF}
        style={({ pressed }) => ({
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: pdfUri ? colors.primary : colors.border,
          borderRadius: 16,
          padding: 32,
          alignItems: 'center',
          gap: 12,
          backgroundColor: pdfUri ? `${colors.primary}10` : colors.muted,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        {pdfUri ? (
          <>
            <FileText size={40} color={colors.primary} strokeWidth={1.5} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primary, textAlign: 'center' }}>
              {pdfName}
            </Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Toque para trocar o arquivo</Text>
          </>
        ) : (
          <>
            <Upload size={40} color={colors.mutedForeground} strokeWidth={1.5} />
            <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>Selecionar PDF do Edital</Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Apenas arquivos .pdf</Text>
          </>
        )}
      </Pressable>

      {pdfUri && (
        <Pressable
          onPress={startAnalyze}
          style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}
        >
          <LinearGradient
            colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Brain size={18} color="white" strokeWidth={2} />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Analisar Edital com IA</Text>
          </LinearGradient>
        </Pressable>
      )}
    </ScrollView>
  );

  const renderProgress = (label: string) => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 24 }}>
      <ActivityIndicator size="large" color={colors.primary} />
      <View style={{ width: '100%', height: 6, backgroundColor: colors.muted, borderRadius: 3, overflow: 'hidden' }}>
        <View style={{ width: `${progress}%`, height: '100%', backgroundColor: colors.primary, borderRadius: 3 }} />
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>{label}</Text>
        <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center' }}>{message}</Text>
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{progress}%</Text>
      </View>
    </View>
  );

  const renderSelectCargo = () => (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      {analyzeResult && (
        <View style={{ backgroundColor: colors.muted, borderRadius: 12, padding: 14, gap: 4, marginBottom: 4 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground }}>{analyzeResult.orgao}</Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{analyzeResult.concurso}</Text>
          {analyzeResult.banca ? (
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Banca: {analyzeResult.banca}</Text>
          ) : null}
        </View>
      )}

      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.foreground }}>
        {analyzeResult?.cargos.length ?? 0} cargo(s) compatível(is) encontrado(s). Selecione um:
      </Text>

      {(analyzeResult?.cargos ?? []).map((c: CargoConcurso) => (
        <Pressable
          key={c.cargo}
          onPress={() => setSelectedCargo(c.cargo)}
          style={({ pressed }) => ({
            borderWidth: 1.5,
            borderColor: selectedCargo === c.cargo ? colors.primary : colors.border,
            borderRadius: 14,
            padding: 14,
            gap: 6,
            backgroundColor: selectedCargo === c.cargo ? `${colors.primary}10` : colors.card,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, flex: 1 }}>{c.cargo}</Text>
            {selectedCargo === c.cargo && <Check size={16} color={colors.primary} strokeWidth={2.5} />}
          </View>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.escolaridade}</Text>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            {c.salario ? <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '600' }}>{c.salario}</Text> : null}
            {c.vagas_total ? <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.vagas_total} vaga(s)</Text> : null}
            {c.carga_horaria ? <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{c.carga_horaria}</Text> : null}
          </View>
        </Pressable>
      ))}

      {selectedCargo ? (
        <Pressable
          onPress={startGenerate}
          style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.85 : 1, marginTop: 8 })}
        >
          <LinearGradient
            colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Brain size={18} color="white" strokeWidth={2} />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Gerar Plano de Estudos</Text>
          </LinearGradient>
        </Pressable>
      ) : null}
    </ScrollView>
  );

  const renderDone = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#dcfce7', alignItems: 'center', justifyContent: 'center' }}>
        <Check size={40} color="#16a34a" strokeWidth={2.5} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground }}>Plano criado!</Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>
          Seu plano de estudos personalizado está pronto com disciplinas, tópicos e carga horária.
        </Text>
      </View>
      <Pressable
        onPress={() => router.replace(`/plano-estudos/${planId}` as any)}
        style={({ pressed }) => ({ borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.85 : 1, width: '100%' })}
      >
        <LinearGradient
          colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Ver Plano de Estudos</Text>
          <ChevronRight size={18} color="white" strokeWidth={2.5} />
        </LinearGradient>
      </Pressable>
    </View>
  );

  const renderError = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center' }}>
        <AlertCircle size={40} color="#dc2626" strokeWidth={2} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}>Ocorreu um erro</Text>
        <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>{error}</Text>
      </View>
      <Pressable
        onPress={() => { setStep('upload'); setError(''); setProgress(0); }}
        style={({ pressed }) => ({
          borderWidth: 1.5, borderColor: colors.primary, borderRadius: 14,
          paddingVertical: 14, paddingHorizontal: 32, opacity: pressed ? 0.8 : 1,
        })}
      >
        <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 15 }}>Tentar novamente</Text>
      </Pressable>
    </View>
  );

  const stepTitles: Record<Step, string> = {
    upload:       'Gerar Plano de Estudos',
    analyzing:    'Analisando Edital...',
    select_cargo: 'Escolha o Cargo',
    generating:   'Gerando Plano...',
    done:         'Plano Criado!',
    error:        'Erro',
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={() => router.back()}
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
          <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
            {stepTitles[step]}
          </Text>
        </View>
      </LinearGradient>

      {/* Content */}
      <View style={{ flex: 1 }}>
        {step === 'upload'       && renderUpload()}
        {step === 'analyzing'    && renderProgress('Analisando o edital com IA...')}
        {step === 'select_cargo' && renderSelectCargo()}
        {step === 'generating'   && renderProgress('Gerando plano personalizado...')}
        {step === 'done'         && renderDone()}
        {step === 'error'        && renderError()}
      </View>
    </View>
  );
}
