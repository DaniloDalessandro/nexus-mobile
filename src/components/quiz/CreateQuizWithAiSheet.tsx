import { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import {
  Brain, Upload, FileText, CheckCircle, AlertTriangle, X, ChevronRight,
} from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { toastError } from '@/components/ui/Toast';
import { uploadMultipart, apiStream } from '@/api/client';

type Step = 'upload' | 'cargos' | 'cotas' | 'localidades' | 'generating' | 'done' | 'error';
interface PdfFile { uri: string; name: string; type: string; }
interface Localidade { id: string; city_name: string; state_code: string; immediate_vacancies: number; }

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function CreateQuizWithAiSheet({ visible, onClose }: Props) {
  const { colors } = useColorScheme();
  const ref = useRef<BottomSheetModal>(null);

  const [step, setStep] = useState<Step>('upload');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('Iniciando...');
  const [errorMsg, setErrorMsg] = useState('');
  const [pdfFile, setPdfFile] = useState<PdfFile | null>(null);
  const [cargos, setCargos] = useState<string[]>([]);
  const [cargo, setCargo] = useState('');
  const [cotas, setCotas] = useState<string[]>([]);
  const [cota, setCota] = useState('');
  const [localidades, setLocalidades] = useState<Localidade[]>([]);
  const [localidade, setLocalidade] = useState('');
  const [quizId, setQuizId] = useState('');

  useEffect(() => {
    if (visible) ref.current?.present();
    else ref.current?.dismiss();
  }, [visible]);

  const reset = useCallback(() => {
    setStep('upload');
    setLoading(false);
    setProgress(0);
    setProgressMsg('Iniciando...');
    setErrorMsg('');
    setPdfFile(null);
    setCargos([]);
    setCargo('');
    setCotas([]);
    setCota('');
    setLocalidades([]);
    setLocalidade('');
    setQuizId('');
  }, []);

  const handleClose = () => {
    onClose();
    reset();
  };

  const pickPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > 20 * 1024 * 1024) {
        toastError('Arquivo muito grande', 'Máximo 20MB');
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

  const handleCargoNext = async () => {
    if (!cargo || !pdfFile) return;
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
      const data = await uploadMultipart('/simulados/ai/simulado/localidades/', pdfFile, { cargo, cota });
      setLocalidades(data.localidades ?? []);
      setStep('localidades');
    } catch (e: any) {
      toastError('Erro', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!localidade || !pdfFile) return;
    setStep('generating');
    setProgress(0);
    setProgressMsg('Iniciando geração...');
    try {
      const data = await uploadMultipart('/simulados/ai/simulado/gerar/', pdfFile, {
        cargo,
        cota,
        localidade_id: localidade,
        visibility: 'public',
        is_indeterminate: 'true',
      });
      const jobId = data.job_id;
      await apiStream(`/simulados/ai/simulado/${jobId}/stream/`, (event) => {
        if (event.progress != null) setProgress(event.progress);
        if (event.message) setProgressMsg(event.message);
        if (event.status === 'done' && event.quiz_id) {
          setQuizId(event.quiz_id);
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

  const renderHandle = useCallback(
    () => (
      <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
        <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border }} />
      </View>
    ),
    [colors.border],
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={['72%', '92%']}
      onDismiss={handleClose}
      backgroundComponent={({ style, ...props }) => (
        <View
          {...props}
          style={[style, {
            backgroundColor: colors.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }]}
        />
      )}
      handleComponent={renderHandle}
    >
      <BottomSheetScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 0 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Sheet header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{
              width: 42, height: 42, borderRadius: 13,
              backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
            }}>
              <Brain size={22} color="white" />
            </View>
            <View>
              <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground }}>Criar com IA</Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Analise automática do edital</Text>
            </View>
          </View>
          <Pressable onPress={handleClose} hitSlop={12} style={{ padding: 6 }}>
            <X size={22} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Step indicators */}
        {(step === 'upload' || step === 'cargos' || step === 'cotas' || step === 'localidades') && (
          <View style={{ flexDirection: 'row', gap: 5, marginBottom: 20 }}>
            {(['upload', 'cargos', 'cotas', 'localidades'] as Step[]).map((s, i) => {
              const steps: Step[] = ['upload', 'cargos', 'cotas', 'localidades'];
              const current = steps.indexOf(step);
              const isActive = i === current;
              const isDone = i < current;
              return (
                <View
                  key={s}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: isDone || isActive ? colors.primary : colors.muted,
                    opacity: isActive ? 1 : isDone ? 0.6 : 0.3,
                  }}
                />
              );
            })}
          </View>
        )}

        {/* Upload step */}
        {step === 'upload' && (
          <View style={{ gap: 16 }}>
            <Text style={{ fontSize: 14, color: colors.mutedForeground, lineHeight: 21 }}>
              Faça upload do edital do concurso em PDF. A IA irá analisar o documento, extrair cargos, cotas e vagas e criar o simulado automaticamente.
            </Text>
            <TouchableOpacity
              onPress={pickPdf}
              disabled={loading}
              activeOpacity={0.75}
              style={{
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: loading ? colors.border : colors.primary,
                borderRadius: 18,
                padding: 40,
                alignItems: 'center',
                gap: 14,
                backgroundColor: loading ? colors.muted : `${colors.primary}10`,
              }}
            >
              {loading ? (
                <>
                  <ActivityIndicator color={colors.primary} size="large" />
                  <Text style={{ fontSize: 14, color: colors.primary, fontWeight: '600' }}>Processando PDF...</Text>
                </>
              ) : (
                <>
                  <View style={{
                    width: 60, height: 60, borderRadius: 18,
                    backgroundColor: `${colors.primary}18`, alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Upload size={28} color={colors.primary} />
                  </View>
                  <View style={{ alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.primary }}>Selecionar PDF</Text>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Edital do concurso · máx. 20MB</Text>
                  </View>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Cargo step */}
        {step === 'cargos' && (
          <View style={{ gap: 16 }}>
            {pdfFile && (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 10,
                backgroundColor: colors.muted, borderRadius: 12, padding: 12,
              }}>
                <FileText size={18} color={colors.primary} />
                <Text style={{ flex: 1, fontSize: 13, color: colors.foreground, fontWeight: '500' }} numberOfLines={1}>
                  {pdfFile.name}
                </Text>
              </View>
            )}
            <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
              {cargos.length} cargo{cargos.length !== 1 ? 's' : ''} encontrado{cargos.length !== 1 ? 's' : ''} no edital
            </Text>
            <Select
              label="Cargo pretendido"
              options={cargos.map((c) => ({ label: c, value: c }))}
              value={cargo}
              onChange={setCargo}
              placeholder="Selecione o cargo..."
            />
            <Button onPress={handleCargoNext} loading={loading} disabled={!cargo}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Continuar</Text>
                <ChevronRight size={16} color="white" />
              </View>
            </Button>
          </View>
        )}

        {/* Cota step */}
        {step === 'cotas' && (
          <View style={{ gap: 16 }}>
            <View style={{
              backgroundColor: colors.muted, borderRadius: 10, padding: 10,
              flexDirection: 'row', alignItems: 'center', gap: 8,
            }}>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Cargo:</Text>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground, flex: 1 }} numberOfLines={1}>{cargo}</Text>
            </View>
            <Select
              label="Modalidade / Cota"
              options={cotas.map((c) => ({ label: c, value: c }))}
              value={cota}
              onChange={setCota}
              placeholder="Selecione a modalidade..."
            />
            <Button onPress={handleCotaNext} loading={loading} disabled={!cota}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Continuar</Text>
                <ChevronRight size={16} color="white" />
              </View>
            </Button>
          </View>
        )}

        {/* Localidade step */}
        {step === 'localidades' && (
          <View style={{ gap: 16 }}>
            <View style={{
              backgroundColor: colors.muted, borderRadius: 10, padding: 10, gap: 4,
            }}>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                {cargo} · {cota}
              </Text>
            </View>
            <Select
              label="Localidade de concorrência"
              options={localidades.map((l) => ({
                label: `${l.city_name} — ${l.state_code} (${l.immediate_vacancies} vaga${l.immediate_vacancies !== 1 ? 's' : ''})`,
                value: l.id,
              }))}
              value={localidade}
              onChange={setLocalidade}
              placeholder="Selecione a localidade..."
            />
            <Button onPress={handleGenerate} disabled={!localidade}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Brain size={16} color="white" />
                <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>Gerar com IA</Text>
              </View>
            </Button>
          </View>
        )}

        {/* Generating step */}
        {step === 'generating' && (
          <View style={{ alignItems: 'center', gap: 24, paddingVertical: 20 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 24,
              backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
            }}>
              <Brain size={40} color="white" />
            </View>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}>Gerando simulado...</Text>
              <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center', lineHeight: 20 }}>
                {progressMsg}
              </Text>
            </View>
            <ProgressBar progress={progress} color={colors.primary} className="w-full" />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              {Math.round(progress * 100)}% concluído
            </Text>
          </View>
        )}

        {/* Done step */}
        {step === 'done' && (
          <View style={{ alignItems: 'center', gap: 20, paddingVertical: 24 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: `${colors.success}20`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={44} color={colors.success} />
            </View>
            <View style={{ alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground }}>Simulado criado!</Text>
              <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: 'center' }}>
                O simulado foi gerado com sucesso pela IA. Você pode revisá-lo e publicá-lo agora.
              </Text>
            </View>
            <Button
              onPress={() => {
                handleClose();
                router.push(`/simulados/${quizId}/informacoes` as any);
              }}
              size="lg"
            >
              Ver Simulado
            </Button>
          </View>
        )}

        {/* Error step */}
        {step === 'error' && (
          <View style={{ alignItems: 'center', gap: 20, paddingVertical: 24 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: `${colors.destructive}15`,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={44} color={colors.destructive} />
            </View>
            <View style={{ alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: colors.foreground }}>Erro ao gerar</Text>
              <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: 'center' }}>{errorMsg}</Text>
            </View>
            <Button onPress={reset} variant="outline">Tentar novamente</Button>
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
