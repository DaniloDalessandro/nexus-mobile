import { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import {
  FileText,
  ChevronRight,
  ChevronLeft,
  Upload,
  Check,
  Brain,
  Zap,
  Search,
  Package,
  X,
} from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AiSimuladoAPI, AiCargo, AiCota, AiLocalidade } from '@/api/admin';
import { toastError } from '@/components/ui/Toast';

interface Props {
  visible: boolean;
  onClose: () => void;
}

type Phase = 'starting' | 'reading' | 'searching' | 'generating' | 'assembling' | 'done';

const phaseConfig: Record<Phase, { icon: React.ElementType; label: string }> = {
  starting: { icon: Zap, label: 'Iniciando análise' },
  reading: { icon: FileText, label: 'Lendo edital' },
  searching: { icon: Search, label: 'Buscando questões' },
  generating: { icon: Brain, label: 'Gerando questões' },
  assembling: { icon: Package, label: 'Montando simulado' },
  done: { icon: Check, label: 'Concluído!' },
};

export function CreateQuizWithAiSheet({ visible, onClose }: Props) {
  const { colors } = useColorScheme();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Step 1 — PDF
  const [pdfFile, setPdfFile] = useState<{ uri: string; name: string } | null>(null);
  const [pdfFormData, setPdfFormData] = useState<FormData | null>(null);

  // Step 2 — Cargo
  const [cargos, setCargos] = useState<AiCargo[]>([]);
  const [selectedCargo, setSelectedCargo] = useState('');

  // Step 3 — Cota + Localidade
  const [cotas, setCotas] = useState<AiCota[]>([]);
  const [selectedCota, setSelectedCota] = useState('');
  const [localidades, setLocalidades] = useState<AiLocalidade[]>([]);
  const [selectedLocalidade, setSelectedLocalidade] = useState('');

  // Step 4 — Configurações
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [isIndeterminate, setIsIndeterminate] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState('');
  const [allowedAttempts, setAllowedAttempts] = useState('');

  // Step 5 — Geração
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>('starting');
  const [phaseMessage, setPhaseMessage] = useState('');
  const [generatedQuizId, setGeneratedQuizId] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const reset = () => {
    setStep(0);
    setLoading(false);
    setPdfFile(null);
    setPdfFormData(null);
    setCargos([]);
    setSelectedCargo('');
    setCotas([]);
    setSelectedCota('');
    setLocalidades([]);
    setSelectedLocalidade('');
    setVisibility('public');
    setIsIndeterminate(true);
    setStartDate('');
    setEndDate('');
    setTimeLimitMinutes('');
    setAllowedAttempts('');
    setProgress(0);
    setPhase('starting');
    setPhaseMessage('');
    setGeneratedQuizId(null);
    setGenError(null);
    abortRef.current = false;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const pickPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    if (asset.size && asset.size > 20 * 1024 * 1024) {
      toastError('Arquivo muito grande', 'O PDF deve ter no máximo 20MB');
      return;
    }
    setPdfFile({ uri: asset.uri, name: asset.name });
    const fd = new FormData();
    fd.append('edital', { uri: asset.uri, name: asset.name, type: 'application/pdf' } as any);
    setPdfFormData(fd);
  };

  const stepUploadPdf = async () => {
    if (!pdfFormData) return;
    setLoading(true);
    try {
      const res = await AiSimuladoAPI.cargos(pdfFormData);
      setCargos(res.cargos ?? []);
      setStep(1);
    } catch (err: any) {
      toastError('Erro ao processar PDF', err.message);
    } finally {
      setLoading(false);
    }
  };

  const stepSelectCargo = async () => {
    if (!selectedCargo || !pdfFormData) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('edital', { uri: pdfFile!.uri, name: pdfFile!.name, type: 'application/pdf' } as any);
      fd.append('cargo_id', selectedCargo);
      const res = await AiSimuladoAPI.cotas(fd);
      setCotas(res.cotas ?? []);
      setStep(2);
    } catch (err: any) {
      toastError('Erro', err.message);
    } finally {
      setLoading(false);
    }
  };

  const stepSelectCota = async () => {
    if (!selectedCota || !pdfFile) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('edital', { uri: pdfFile.uri, name: pdfFile.name, type: 'application/pdf' } as any);
      fd.append('cargo_id', selectedCargo);
      fd.append('cota_id', selectedCota);
      const res = await AiSimuladoAPI.localidades(fd);
      setLocalidades(res.localidades ?? []);
      setStep(3);
    } catch (err: any) {
      toastError('Erro', err.message);
    } finally {
      setLoading(false);
    }
  };

  const startGeneration = async () => {
    if (!pdfFile) return;
    setStep(4);
    abortRef.current = false;
    setProgress(0);
    setPhase('starting');
    setPhaseMessage('Iniciando...');
    setGenError(null);

    try {
      const fd = new FormData();
      fd.append('edital', { uri: pdfFile.uri, name: pdfFile.name, type: 'application/pdf' } as any);
      fd.append('cargo_id', selectedCargo);
      if (selectedCota) fd.append('cota_id', selectedCota);
      if (selectedLocalidade) fd.append('localidade_id', selectedLocalidade);
      fd.append('visibility', visibility);
      fd.append('is_indeterminate', String(isIndeterminate));
      if (!isIndeterminate && startDate) fd.append('start_date', startDate);
      if (!isIndeterminate && endDate) fd.append('end_date', endDate);
      if (timeLimitMinutes) fd.append('time_limit_minutes', timeLimitMinutes);
      if (allowedAttempts) fd.append('allowed_attempts', allowedAttempts);

      const { job_id } = await AiSimuladoAPI.gerar(fd);

      await AiSimuladoAPI.stream(job_id, (data) => {
        if (abortRef.current) return;
        if (data.progress !== undefined) setProgress(data.progress / 100);
        if (data.phase) setPhase(data.phase as Phase);
        if (data.message) setPhaseMessage(data.message);
        if (data.status === 'done' && data.quiz_id) {
          setGeneratedQuizId(data.quiz_id);
          setPhase('done');
          setProgress(1);
        }
        if (data.status === 'error') {
          setGenError(data.message || 'Erro na geração');
        }
      });
    } catch (err: any) {
      if (!abortRef.current) setGenError(err.message);
    }
  };

  const steps = ['Upload', 'Cargo', 'Cota', 'Config', 'Gerando'];

  const PhaseIcon = phaseConfig[phase]?.icon ?? Brain;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 pt-12 pb-4 bg-card border-b border-border">
          <View className="flex-row items-center gap-2">
            <Brain size={22} color={colors.primary} />
            <Text className="text-lg font-bold text-foreground">Criar com IA</Text>
          </View>
          <Pressable onPress={handleClose} accessibilityRole="button">
            <X size={22} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Progress steps */}
        {step < 4 && (
          <View className="px-4 py-3 bg-card border-b border-border">
            <View className="flex-row gap-1 mb-2">
              {steps.slice(0, 4).map((s, i) => (
                <View key={s} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </View>
            <Text className="text-xs text-muted-foreground">{steps[step]} — Etapa {step + 1} de 4</Text>
          </View>
        )}

        <ScrollView className="flex-1" contentContainerClassName="px-4 py-6 gap-4">
          {/* Step 0 — Upload PDF */}
          {step === 0 && (
            <View className="gap-4">
              <Text className="text-base font-semibold text-foreground">
                Selecione o edital em PDF
              </Text>
              <Text className="text-sm text-muted-foreground">
                A IA irá extrair os cargos, disciplinas e questões do edital automaticamente.
                Tamanho máximo: 20MB.
              </Text>
              <Pressable
                onPress={pickPdf}
                accessibilityRole="button"
                className="border-2 border-dashed border-primary/40 rounded-xl p-8 items-center gap-3"
              >
                <Upload size={40} color={colors.primary} />
                <Text className="text-primary font-semibold">Selecionar PDF</Text>
                {pdfFile && (
                  <Text className="text-xs text-muted-foreground text-center" numberOfLines={2}>
                    {pdfFile.name}
                  </Text>
                )}
              </Pressable>
              {pdfFile && (
                <Button onPress={stepUploadPdf} loading={loading} size="lg">
                  <View className="flex-row items-center gap-2">
                    <ChevronRight size={18} color={colors.primaryForeground} />
                    <Text className="text-primary-foreground font-semibold">Extrair Cargos</Text>
                  </View>
                </Button>
              )}
            </View>
          )}

          {/* Step 1 — Selecionar Cargo */}
          {step === 1 && (
            <View className="gap-4">
              <Text className="text-base font-semibold text-foreground">
                Selecione o cargo
              </Text>
              <Text className="text-sm text-muted-foreground">
                {cargos.length} cargo(s) encontrado(s) no edital.
              </Text>
              <Select
                label="Cargo"
                value={selectedCargo}
                onChange={setSelectedCargo}
                options={cargos.map((c) => ({ label: c.nome, value: c.id }))}
                placeholder="Selecione um cargo"
              />
              <Button
                onPress={stepSelectCargo}
                loading={loading}
                disabled={!selectedCargo}
                size="lg"
              >
                <View className="flex-row items-center gap-2">
                  <ChevronRight size={18} color={colors.primaryForeground} />
                  <Text className="text-primary-foreground font-semibold">Próximo</Text>
                </View>
              </Button>
            </View>
          )}

          {/* Step 2 — Selecionar Cota e Localidade */}
          {step === 2 && (
            <View className="gap-4">
              <Text className="text-base font-semibold text-foreground">
                Cota e localidade
              </Text>
              <Select
                label="Modalidade / Cota"
                value={selectedCota}
                onChange={setSelectedCota}
                options={cotas.map((c) => ({ label: c.nome, value: c.id }))}
                placeholder="Selecione (opcional)"
              />
              {localidades.length > 0 && (
                <Select
                  label="Localidade (vaga)"
                  value={selectedLocalidade}
                  onChange={setSelectedLocalidade}
                  options={localidades.map((l) => ({
                    label: `${l.cidade} - ${l.estado} (${l.vagas_imediatas} vagas)`,
                    value: l.id,
                  }))}
                  placeholder="Selecione (opcional)"
                />
              )}
              <View className="flex-row gap-3">
                <Button variant="outline" onPress={() => setStep(1)} className="flex-1">
                  <Text className="text-primary font-semibold">Voltar</Text>
                </Button>
                <Button
                  onPress={stepSelectCota}
                  loading={loading}
                  className="flex-1"
                >
                  <Text className="text-primary-foreground font-semibold">Próximo</Text>
                </Button>
              </View>
            </View>
          )}

          {/* Step 3 — Configurações */}
          {step === 3 && (
            <Card className="gap-4">
              <Text className="text-base font-semibold text-foreground">Configurações</Text>

              <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">Visibilidade</Text>
                <View className="flex-row gap-2">
                  {(['public', 'private'] as const).map((v) => (
                    <Pressable
                      key={v}
                      onPress={() => setVisibility(v)}
                      className={`flex-1 p-3 rounded-lg border ${visibility === v ? 'border-primary bg-primary/10' : 'border-input'}`}
                    >
                      <Text className="text-center text-foreground">
                        {v === 'public' ? 'Pública' : 'Privada'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-foreground">Sem prazo determinado</Text>
                <Switch value={isIndeterminate} onValueChange={setIsIndeterminate} />
              </View>

              {!isIndeterminate && (
                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Input label="Início (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} />
                  </View>
                  <View className="flex-1">
                    <Input label="Fim (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} />
                  </View>
                </View>
              )}

              <Input
                label="Tempo limite (minutos)"
                keyboardType="numeric"
                value={timeLimitMinutes}
                onChangeText={setTimeLimitMinutes}
                placeholder="Sem limite"
              />
              <Input
                label="Tentativas (0 = ilimitado)"
                keyboardType="numeric"
                value={allowedAttempts}
                onChangeText={setAllowedAttempts}
                placeholder="Ilimitado"
              />

              <View className="flex-row gap-3">
                <Button variant="outline" onPress={() => setStep(2)} className="flex-1">
                  <Text className="text-primary font-semibold">Voltar</Text>
                </Button>
                <Button onPress={startGeneration} className="flex-1">
                  <View className="flex-row items-center gap-1">
                    <Brain size={16} color={colors.primaryForeground} />
                    <Text className="text-primary-foreground font-semibold">Gerar</Text>
                  </View>
                </Button>
              </View>
            </Card>
          )}

          {/* Step 4 — Geração (progresso) */}
          {step === 4 && (
            <View className="gap-6 items-center py-8">
              {genError ? (
                <View className="gap-4 items-center w-full">
                  <View className="w-16 h-16 rounded-full bg-destructive/10 items-center justify-center">
                    <X size={32} color={colors.destructive} />
                  </View>
                  <Text className="text-lg font-bold text-destructive text-center">
                    Erro na geração
                  </Text>
                  <Text className="text-sm text-muted-foreground text-center">{genError}</Text>
                  <Button variant="outline" onPress={handleClose} className="w-full">
                    <Text className="text-primary font-semibold">Fechar</Text>
                  </Button>
                </View>
              ) : generatedQuizId ? (
                <View className="gap-4 items-center w-full">
                  <View className="w-16 h-16 rounded-full bg-success/10 items-center justify-center">
                    <Check size={32} color={colors.success} />
                  </View>
                  <Text className="text-xl font-bold text-foreground text-center">
                    Simulado criado!
                  </Text>
                  <Text className="text-sm text-muted-foreground text-center">
                    Seu simulado foi gerado com sucesso pela IA.
                  </Text>
                  <Button
                    size="lg"
                    className="w-full"
                    onPress={() => {
                      handleClose();
                      router.push(`/simulados/${generatedQuizId}/informacoes`);
                    }}
                  >
                    <Text className="text-primary-foreground font-semibold">Ver Simulado</Text>
                  </Button>
                </View>
              ) : (
                <View className="gap-6 items-center w-full">
                  <View className="w-20 h-20 rounded-full bg-primary/10 items-center justify-center">
                    <PhaseIcon size={36} color={colors.primary} />
                  </View>
                  <View className="gap-2 w-full">
                    <View className="flex-row justify-between">
                      <Text className="text-sm font-semibold text-foreground">
                        {phaseConfig[phase]?.label}
                      </Text>
                      <Text className="text-sm text-muted-foreground">
                        {Math.round(progress * 100)}%
                      </Text>
                    </View>
                    <ProgressBar progress={progress} />
                  </View>
                  {phaseMessage ? (
                    <Text className="text-sm text-muted-foreground text-center">
                      {phaseMessage}
                    </Text>
                  ) : null}
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text className="text-xs text-muted-foreground text-center">
                    A IA está montando seu simulado. Isso pode levar alguns minutos.
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
