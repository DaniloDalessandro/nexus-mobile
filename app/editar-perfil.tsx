import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Modal,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ExpoImage } from 'expo-image';
import { ChevronDown, ChevronRight, Plus, Pencil, Trash2, X } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { goBackSafe } from '@/components/layout/BackButton';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppSelect } from '@/components/ui/AppSelect';
import { Switch } from '@/components/ui/Switch';
import { Card } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Separator';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormSkeleton } from '@/components/ui/Skeletons';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ProfileAPI, AvatarItem } from '@/api/profile';
import { maskCPF, maskPhone } from '@/utils/format';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { AppDialog } from '@/components/ui/AppDialog';
import { AcademicFormation, Certification, Language, ProfessionalProfile } from '@/types/catalog';

interface FormValues {
  first_name: string;
  last_name: string;
  cpf: string;
  phone: string;
  city: string;
  state: string;
  is_mesario: boolean;
  is_jurado: boolean;
  is_military: boolean;
  pcd: boolean;
  raca_cor: string;
  education_level: string;
}

const proficiencyOptions = [
  { label: 'Básico', value: 'basico' },
  { label: 'Intermediário', value: 'intermediario' },
  { label: 'Avançado', value: 'avancado' },
  { label: 'Fluente', value: 'fluente' },
  { label: 'Nativo', value: 'nativo' },
];

const academicLevelOptions = [
  { label: 'Ensino Médio', value: 'ensino_medio' },
  { label: 'Técnico', value: 'tecnico' },
  { label: 'Certificação', value: 'certificacao' },
  { label: 'Graduação', value: 'graduacao' },
  { label: 'Especialização', value: 'especializacao' },
  { label: 'Mestrado', value: 'mestrado' },
  { label: 'Doutorado', value: 'doutorado' },
];

const academicStatusOptions = [
  { label: 'Em andamento', value: 'em_andamento' },
  { label: 'Concluído', value: 'concluido' },
  { label: 'Trancado', value: 'trancado' },
  { label: 'Abandonado', value: 'abandonado' },
];

const modalityOptions = [
  { label: 'Presencial', value: 'presencial' },
  { label: 'EAD', value: 'ead' },
  { label: 'Semipresencial', value: 'semipresencial' },
];

function SectionHeader({
  title,
  expanded,
  onToggle,
  onAdd,
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  onAdd: () => void;
}) {
  const { colors } = useColorScheme();
  return (
    <View className="flex-row items-center justify-between">
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        className="flex-row items-center gap-2 flex-1 py-1"
      >
        {expanded ? (
          <ChevronDown size={18} color={colors.primary} />
        ) : (
          <ChevronRight size={18} color={colors.mutedForeground} />
        )}
        <Text className="text-base font-semibold text-foreground">{title}</Text>
      </Pressable>
      <Pressable onPress={onAdd} accessibilityRole="button" className="p-1">
        <Plus size={18} color={colors.primary} />
      </Pressable>
    </View>
  );
}

export default function EditarPerfilScreen() {
  const { profile } = useAuth();
  const loadMe = useAuthStore((s) => s.loadMe);
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();

  // Avatar picker modal
  const [deleteDialog, setDeleteDialog] = useState<{ action: () => void } | null>(null);
  const [avatarModal, setAvatarModal] = useState(false);
  const [avatarCategory, setAvatarCategory] = useState<string | null>(null);

  // Section toggles
  const [showAcademic, setShowAcademic] = useState(false);
  const [showCertifications, setShowCertifications] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [showProfessional, setShowProfessional] = useState(false);

  // Academic modal
  const [academicModal, setAcademicModal] = useState(false);
  const [editingAcademic, setEditingAcademic] = useState<AcademicFormation | null>(null);
  const [acLevel, setAcLevel] = useState('graduacao');
  const [acCourse, setAcCourse] = useState('');
  const [acInstitution, setAcInstitution] = useState('');
  const [acStartDate, setAcStartDate] = useState('');
  const [acEndDate, setAcEndDate] = useState('');
  const [acStatus, setAcStatus] = useState<
    'em_andamento' | 'concluido' | 'trancado' | 'abandonado'
  >('em_andamento');
  const [acModality, setAcModality] = useState<'presencial' | 'semipresencial' | 'ead'>(
    'presencial',
  );

  // Certification modal
  const [certModal, setCertModal] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certObtained, setCertObtained] = useState('');
  const [certExpires, setCertExpires] = useState('');

  // Language modal
  const [langModal, setLangModal] = useState(false);
  const [editingLang, setEditingLang] = useState<Language | null>(null);
  const [langName, setLangName] = useState('');
  const [langReading, setLangReading] = useState('basic');
  const [langWriting, setLangWriting] = useState('basic');
  const [langSpeaking, setLangSpeaking] = useState('basic');

  // Basic profile form
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      first_name: profile?.first_name ?? '',
      last_name: profile?.last_name ?? '',
      cpf: profile?.cpf ?? '',
      phone: profile?.phone ?? '',
      city: profile?.city ?? '',
      state: profile?.state ?? '',
      is_mesario: profile?.is_mesario ?? false,
      is_jurado: profile?.is_jurado ?? false,
      is_military: profile?.is_military ?? false,
      pcd: profile?.pcd ?? false,
      raca_cor: profile?.raca_cor ?? '',
      education_level: profile?.education_level ?? '',
    },
  });

  // Remote data
  const {
    data: academic = [],
    refetch: refetchAcademic,
    isLoading: academicLoading,
  } = useQuery({
    queryKey: ['academic'],
    queryFn: ProfileAPI.academic.list,
    enabled: showAcademic,
  });

  const {
    data: certifications = [],
    refetch: refetchCerts,
    isLoading: certsLoading,
  } = useQuery({
    queryKey: ['certifications'],
    queryFn: ProfileAPI.certifications.list,
    enabled: showCertifications,
  });

  const {
    data: languages = [],
    refetch: refetchLangs,
    isLoading: langsLoading,
  } = useQuery({
    queryKey: ['languages'],
    queryFn: ProfileAPI.languages.list,
    enabled: showLanguages,
  });

  const { data: professional, refetch: refetchProfessional } = useQuery({
    queryKey: ['professional'],
    queryFn: ProfileAPI.professional.get,
    enabled: showProfessional,
  });

  // Avatar catalog query (lazy — only fetched when modal opens)
  const { data: avatarCatalog, isLoading: avatarLoading } = useQuery({
    queryKey: ['avatars'],
    queryFn: ProfileAPI.getAvatars,
    enabled: avatarModal,
    staleTime: Infinity,
  });

  const avatarMutation = useMutation({
    mutationFn: (url: string) => ProfileAPI.updateAvatar(url),
    onSuccess: () => {
      toastSuccess('Avatar atualizado');
      loadMe();
      setAvatarModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  // Mutations - profile
  const updateMutation = useMutation({
    mutationFn: (data: Partial<FormValues>) => ProfileAPI.update(data),
    onSuccess: () => {
      toastSuccess('Perfil atualizado');
      queryClient.invalidateQueries({ queryKey: ['me'] });
      goBackSafe('/(tabs)/perfil');
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  // Mutations - academic
  const createAcademic = useMutation({
    mutationFn: (d: Partial<AcademicFormation>) => ProfileAPI.academic.create(d),
    onSuccess: () => {
      toastSuccess('Formação adicionada');
      refetchAcademic();
      setAcademicModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const updateAcademic = useMutation({
    mutationFn: ({ id, d }: { id: string; d: Partial<AcademicFormation> }) =>
      ProfileAPI.academic.update(id, d),
    onSuccess: () => {
      toastSuccess('Formação atualizada');
      refetchAcademic();
      setAcademicModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const deleteAcademic = useMutation({
    mutationFn: (id: string) => ProfileAPI.academic.delete(id),
    onSuccess: () => {
      toastSuccess('Formação removida');
      refetchAcademic();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  // Mutations - certifications
  const createCert = useMutation({
    mutationFn: (d: Partial<Certification>) => ProfileAPI.certifications.create(d),
    onSuccess: () => {
      toastSuccess('Certificação adicionada');
      refetchCerts();
      setCertModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const updateCert = useMutation({
    mutationFn: ({ id, d }: { id: string; d: Partial<Certification> }) =>
      ProfileAPI.certifications.update(id, d),
    onSuccess: () => {
      toastSuccess('Certificação atualizada');
      refetchCerts();
      setCertModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const deleteCert = useMutation({
    mutationFn: (id: string) => ProfileAPI.certifications.delete(id),
    onSuccess: () => {
      toastSuccess('Certificação removida');
      refetchCerts();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  // Mutations - languages
  const createLang = useMutation({
    mutationFn: (d: Partial<Language>) => ProfileAPI.languages.create(d),
    onSuccess: () => {
      toastSuccess('Idioma adicionado');
      refetchLangs();
      setLangModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const updateLang = useMutation({
    mutationFn: ({ id, d }: { id: string; d: Partial<Language> }) =>
      ProfileAPI.languages.update(id, d),
    onSuccess: () => {
      toastSuccess('Idioma atualizado');
      refetchLangs();
      setLangModal(false);
    },
    onError: (err: any) => toastError('Erro', err.message),
  });
  const deleteLang = useMutation({
    mutationFn: (id: string) => ProfileAPI.languages.delete(id),
    onSuccess: () => {
      toastSuccess('Idioma removido');
      refetchLangs();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  // Mutations - professional
  const updateProfessional = useMutation({
    mutationFn: (d: Partial<ProfessionalProfile>) => ProfileAPI.professional.update(d),
    onSuccess: () => {
      toastSuccess('Perfil profissional atualizado');
      refetchProfessional();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const [profArea, setProfArea] = useState(professional?.main_area ?? '');
  const [profRole, setProfRole] = useState(professional?.current_position ?? '');
  const [profYears, setProfYears] = useState(professional?.years_experience?.toString() ?? '');
  const [profSpec, setProfSpec] = useState(professional?.specialization_area ?? '');

  const onSubmit = (data: FormValues) => updateMutation.mutate(data);

  const pickAvatar = () => {
    setAvatarCategory(null);
    setAvatarModal(true);
  };

  const openAcademicModal = (item?: AcademicFormation) => {
    setEditingAcademic(item ?? null);
    setAcLevel(item?.level ?? 'graduacao');
    setAcCourse(item?.course_name ?? '');
    setAcInstitution(item?.institution ?? '');
    setAcStartDate(item?.start_date ?? '');
    setAcEndDate(item?.end_date ?? '');
    setAcStatus(item?.status ?? 'em_andamento');
    setAcModality(item?.modality ?? 'presencial');
    setAcademicModal(true);
  };

  const saveAcademic = () => {
    const d = {
      level: acLevel,
      course_name: acCourse,
      institution: acInstitution,
      start_date: acStartDate,
      end_date: acEndDate || null,
      status: acStatus,
      modality: acModality,
    };
    if (editingAcademic) updateAcademic.mutate({ id: editingAcademic.id, d });
    else createAcademic.mutate(d);
  };

  const openCertModal = (item?: Certification) => {
    setEditingCert(item ?? null);
    setCertName(item?.name ?? '');
    setCertIssuer(item?.issuing_institution ?? '');
    setCertObtained(item?.obtained_date ?? '');
    setCertExpires(item?.expiry_date ?? '');
    setCertModal(true);
  };

  const saveCert = () => {
    const d = {
      name: certName,
      issuing_institution: certIssuer,
      obtained_date: certObtained,
      expiry_date: certExpires || null,
    };
    if (editingCert) updateCert.mutate({ id: editingCert.id, d });
    else createCert.mutate(d);
  };

  const openLangModal = (item?: Language) => {
    setEditingLang(item ?? null);
    setLangName(item?.language ?? '');
    setLangReading(item?.reading_level ?? 'basico');
    setLangWriting(item?.writing_level ?? 'basico');
    setLangSpeaking(item?.speaking_level ?? 'basico');
    setLangModal(true);
  };

  const saveLang = () => {
    const d = {
      language: langName,
      reading_level: langReading as any,
      writing_level: langWriting as any,
      speaking_level: langSpeaking as any,
    };
    if (editingLang) updateLang.mutate({ id: editingLang.id, d });
    else createLang.mutate(d);
  };

  const confirmDelete = (action: () => void) => setDeleteDialog({ action });

  if (!profile) {
    return <FormSkeleton />;
  }

  return (
    <View className="flex-1 bg-background">
      <Header title="Editar Perfil" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerClassName="px-4 py-4 gap-4 pb-12"
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar */}
          <Pressable
            onPress={pickAvatar}
            accessibilityRole="button"
            accessibilityLabel="Alterar avatar"
            className="items-center"
          >
            {profile?.avatar_url ? (
              <ExpoImage
                source={{ uri: profile.avatar_url }}
                style={{ width: 96, height: 96, borderRadius: 48 }}
                contentFit="cover"
              />
            ) : (
              <View className="w-24 h-24 rounded-full bg-primary items-center justify-center">
                <Text className="text-primary-foreground text-2xl font-bold">
                  {(profile?.first_name?.[0] ?? '?').toUpperCase()}
                </Text>
              </View>
            )}
            <Text className="text-primary font-semibold mt-2">Alterar foto</Text>
          </Pressable>

          {/* Dados pessoais */}
          <Card className="gap-3">
            <Text className="text-base font-semibold text-foreground">Dados Pessoais</Text>
            <Controller
              control={control}
              name="first_name"
              render={({ field }) => (
                <AppInput
                  label="Nome"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.first_name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="last_name"
              render={({ field }) => (
                <AppInput label="Sobrenome" value={field.value} onChangeText={field.onChange} />
              )}
            />
            <Controller
              control={control}
              name="cpf"
              render={({ field }) => (
                <AppInput
                  label="CPF"
                  keyboardType="numeric"
                  value={field.value}
                  onChangeText={(v) => field.onChange(maskCPF(v))}
                />
              )}
            />
            <Controller
              control={control}
              name="phone"
              render={({ field }) => (
                <AppInput
                  label="Telefone"
                  keyboardType="phone-pad"
                  value={field.value}
                  onChangeText={(v) => field.onChange(maskPhone(v))}
                />
              )}
            />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Controller
                  control={control}
                  name="state"
                  render={({ field }) => (
                    <AppInput
                      label="UF"
                      value={field.value}
                      onChangeText={field.onChange}
                      maxLength={2}
                    />
                  )}
                />
              </View>
              <View className="flex-[2]">
                <Controller
                  control={control}
                  name="city"
                  render={({ field }) => (
                    <AppInput label="Cidade" value={field.value} onChangeText={field.onChange} />
                  )}
                />
              </View>
            </View>
          </Card>

          {/* Declarações */}
          <Card className="gap-3">
            <Text className="text-base font-semibold text-foreground">Declarações</Text>
            {(['is_mesario', 'is_jurado', 'is_military', 'pcd'] as const).map((field) => (
              <Controller
                key={field}
                control={control}
                name={field}
                render={({ field: f }) => (
                  <View className="flex-row items-center justify-between">
                    <Text className="text-foreground capitalize">
                      {
                        {
                          is_mesario: 'Mesário',
                          is_jurado: 'Jurado',
                          is_military: 'Militar',
                          pcd: 'PCD',
                        }[field]
                      }
                    </Text>
                    <Switch value={f.value as boolean} onValueChange={f.onChange} />
                  </View>
                )}
              />
            ))}
          </Card>

          <AppButton onPress={handleSubmit(onSubmit)} loading={isSubmitting} size="lg">
            Salvar dados pessoais
          </AppButton>

          <Separator />

          {/* Formações Acadêmicas */}
          <Card className="gap-3">
            <SectionHeader
              title="Formações Acadêmicas"
              expanded={showAcademic}
              onToggle={() => setShowAcademic((v) => !v)}
              onAdd={() => openAcademicModal()}
            />
            {showAcademic && (
              <View className="gap-2">
                {academicLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    {(academic as AcademicFormation[]).map((item) => (
                      <View
                        key={item.id}
                        className="flex-row items-start gap-2 p-3 rounded-lg bg-muted"
                      >
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">
                            {item.course_name}
                          </Text>
                          <Text className="text-xs text-muted-foreground">{item.institution}</Text>
                          <Text className="text-xs text-muted-foreground capitalize">
                            {item.level} · {item.status}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => openAcademicModal(item)}
                          accessibilityRole="button"
                          accessibilityLabel="Editar formação"
                          className="p-1"
                        >
                          <Pencil size={16} color={colors.primary} />
                        </Pressable>
                        <Pressable
                          onPress={() => confirmDelete(() => deleteAcademic.mutate(item.id))}
                          accessibilityRole="button"
                          accessibilityLabel="Remover formação"
                          className="p-1"
                        >
                          <Trash2 size={16} color={colors.destructive} />
                        </Pressable>
                      </View>
                    ))}
                    {(academic as AcademicFormation[]).length === 0 && (
                      <EmptyState
                        title="Nenhuma formação cadastrada."
                        actionLabel="Adicionar"
                        onAction={() => openAcademicModal()}
                        className="py-4"
                      />
                    )}
                  </>
                )}
              </View>
            )}
          </Card>

          {/* Certificações */}
          <Card className="gap-3">
            <SectionHeader
              title="Certificações"
              expanded={showCertifications}
              onToggle={() => setShowCertifications((v) => !v)}
              onAdd={() => openCertModal()}
            />
            {showCertifications && (
              <View className="gap-2">
                {certsLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    {(certifications as Certification[]).map((item) => (
                      <View
                        key={item.id}
                        className="flex-row items-start gap-2 p-3 rounded-lg bg-muted"
                      >
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">{item.name}</Text>
                          <Text className="text-xs text-muted-foreground">
                            {item.issuing_institution}
                          </Text>
                          <Text className="text-xs text-muted-foreground">
                            {item.obtained_date}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => openCertModal(item)}
                          accessibilityRole="button"
                          accessibilityLabel="Editar certificação"
                          className="p-1"
                        >
                          <Pencil size={16} color={colors.primary} />
                        </Pressable>
                        <Pressable
                          onPress={() => confirmDelete(() => deleteCert.mutate(item.id))}
                          accessibilityRole="button"
                          accessibilityLabel="Remover certificação"
                          className="p-1"
                        >
                          <Trash2 size={16} color={colors.destructive} />
                        </Pressable>
                      </View>
                    ))}
                    {(certifications as Certification[]).length === 0 && (
                      <EmptyState
                        title="Nenhuma certificação cadastrada."
                        actionLabel="Adicionar"
                        onAction={() => openCertModal()}
                        className="py-4"
                      />
                    )}
                  </>
                )}
              </View>
            )}
          </Card>

          {/* Idiomas */}
          <Card className="gap-3">
            <SectionHeader
              title="Idiomas"
              expanded={showLanguages}
              onToggle={() => setShowLanguages((v) => !v)}
              onAdd={() => openLangModal()}
            />
            {showLanguages && (
              <View className="gap-2">
                {langsLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    {(languages as Language[]).map((item) => (
                      <View
                        key={item.id}
                        className="flex-row items-start gap-2 p-3 rounded-lg bg-muted"
                      >
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">
                            {item.language}
                          </Text>
                          <Text className="text-xs text-muted-foreground">
                            Leitura: {item.reading_level} · Escrita: {item.writing_level} · Fala:{' '}
                            {item.speaking_level}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => openLangModal(item)}
                          accessibilityRole="button"
                          accessibilityLabel="Editar idioma"
                          className="p-1"
                        >
                          <Pencil size={16} color={colors.primary} />
                        </Pressable>
                        <Pressable
                          onPress={() => confirmDelete(() => deleteLang.mutate(item.id))}
                          accessibilityRole="button"
                          accessibilityLabel="Remover idioma"
                          className="p-1"
                        >
                          <Trash2 size={16} color={colors.destructive} />
                        </Pressable>
                      </View>
                    ))}
                    {(languages as Language[]).length === 0 && (
                      <EmptyState
                        title="Nenhum idioma cadastrado."
                        actionLabel="Adicionar"
                        onAction={() => openLangModal()}
                        className="py-4"
                      />
                    )}
                  </>
                )}
              </View>
            )}
          </Card>

          {/* Perfil Profissional */}
          <Card className="gap-3">
            <SectionHeader
              title="Perfil Profissional"
              expanded={showProfessional}
              onToggle={() => setShowProfessional((v) => !v)}
              onAdd={() => setShowProfessional(true)}
            />
            {showProfessional && (
              <View className="gap-3">
                <AppInput label="Área principal" value={profArea} onChangeText={setProfArea} />
                <AppInput label="Cargo atual" value={profRole} onChangeText={setProfRole} />
                <AppInput
                  label="Anos de experiência"
                  keyboardType="numeric"
                  value={profYears}
                  onChangeText={setProfYears}
                />
                <AppInput
                  label="Área de especialização"
                  value={profSpec}
                  onChangeText={setProfSpec}
                />
                <AppButton
                  onPress={() =>
                    updateProfessional.mutate({
                      main_area: profArea || undefined,
                      current_position: profRole || undefined,
                      years_experience: profYears ? Number(profYears) : undefined,
                      specialization_area: profSpec || undefined,
                    })
                  }
                  loading={updateProfessional.isPending}
                >
                  Salvar perfil profissional
                </AppButton>
              </View>
            )}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal: Formação Acadêmica */}
      <Modal
        visible={academicModal}
        animationType="slide"
        transparent
        presentationStyle="formSheet"
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card rounded-t-2xl p-4 gap-3 max-h-[80%]">
            <Text className="text-lg font-bold text-foreground">
              {editingAcademic ? 'Editar Formação' : 'Nova Formação'}
            </Text>
            <ScrollView className="gap-3" keyboardShouldPersistTaps="handled">
              <AppSelect
                label="Nível"
                value={acLevel}
                onChange={setAcLevel}
                options={academicLevelOptions}
              />
              <View className="h-3" />
              <AppInput label="Curso" value={acCourse} onChangeText={setAcCourse} />
              <View className="h-3" />
              <AppInput label="Instituição" value={acInstitution} onChangeText={setAcInstitution} />
              <View className="h-3" />
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <AppInput
                    label="Início"
                    placeholder="YYYY-MM-DD"
                    value={acStartDate}
                    onChangeText={setAcStartDate}
                  />
                </View>
                <View className="flex-1">
                  <AppInput
                    label="Fim"
                    placeholder="YYYY-MM-DD"
                    value={acEndDate}
                    onChangeText={setAcEndDate}
                  />
                </View>
              </View>
              <View className="h-3" />
              <AppSelect
                label="Status"
                value={acStatus}
                onChange={(v) => setAcStatus(v as any)}
                options={academicStatusOptions}
              />
              <View className="h-3" />
              <AppSelect
                label="Modalidade"
                value={acModality}
                onChange={(v) => setAcModality(v as any)}
                options={modalityOptions}
              />
              <View className="h-4" />
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <AppButton
                variant="outline"
                onPress={() => setAcademicModal(false)}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Cancelar
              </AppButton>
              <AppButton
                onPress={saveAcademic}
                loading={createAcademic.isPending || updateAcademic.isPending}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Salvar
              </AppButton>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Certificação */}
      <Modal visible={certModal} animationType="slide" transparent presentationStyle="formSheet">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card rounded-t-2xl p-4 gap-3">
            <Text className="text-lg font-bold text-foreground">
              {editingCert ? 'Editar Certificação' : 'Nova Certificação'}
            </Text>
            <AppInput label="Nome *" value={certName} onChangeText={setCertName} />
            <AppInput label="Emissor *" value={certIssuer} onChangeText={setCertIssuer} />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <AppInput
                  label="Obtida em"
                  placeholder="YYYY-MM-DD"
                  value={certObtained}
                  onChangeText={setCertObtained}
                />
              </View>
              <View className="flex-1">
                <AppInput
                  label="Expira em"
                  placeholder="YYYY-MM-DD"
                  value={certExpires}
                  onChangeText={setCertExpires}
                />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <AppButton
                variant="outline"
                onPress={() => setCertModal(false)}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Cancelar
              </AppButton>
              <AppButton
                onPress={saveCert}
                loading={createCert.isPending || updateCert.isPending}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Salvar
              </AppButton>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Idioma */}
      <Modal visible={langModal} animationType="slide" transparent presentationStyle="formSheet">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card rounded-t-2xl p-4 gap-3">
            <Text className="text-lg font-bold text-foreground">
              {editingLang ? 'Editar Idioma' : 'Novo Idioma'}
            </Text>
            <AppInput
              label="Idioma *"
              placeholder="Ex: Inglês, Espanhol"
              value={langName}
              onChangeText={setLangName}
            />
            <AppSelect
              label="Leitura"
              value={langReading}
              onChange={setLangReading}
              options={proficiencyOptions}
            />
            <View className="h-2" />
            <AppSelect
              label="Escrita"
              value={langWriting}
              onChange={setLangWriting}
              options={proficiencyOptions}
            />
            <View className="h-2" />
            <AppSelect
              label="Fala"
              value={langSpeaking}
              onChange={setLangSpeaking}
              options={proficiencyOptions}
            />
            <View className="h-2" />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <AppButton
                variant="outline"
                onPress={() => setLangModal(false)}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Cancelar
              </AppButton>
              <AppButton
                onPress={saveLang}
                loading={createLang.isPending || updateLang.isPending}
                style={{ flex: 1 }}
                fullWidth={false}
              >
                Salvar
              </AppButton>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Seletor de Avatar */}
      <Modal
        visible={avatarModal}
        animationType="slide"
        transparent
        presentationStyle="formSheet"
        onRequestClose={() => setAvatarModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                if (avatarCategory) setAvatarCategory(null);
                else setAvatarModal(false);
              }}
            >
              <Text style={{ color: colors.primary, fontSize: 16 }}>
                {avatarCategory ? '← Voltar' : 'Cancelar'}
              </Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.foreground }}>
              {avatarCategory
                ? (avatarCatalog?.categories[avatarCategory]?.label ?? avatarCategory)
                : 'Escolher Avatar'}
            </Text>
            <TouchableOpacity onPress={() => setAvatarModal(false)}>
              <X size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {avatarLoading ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          ) : !avatarCategory ? (
            // Category list
            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
              {avatarCatalog &&
                Object.entries(avatarCatalog.categories).map(([key, cat]) => (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setAvatarCategory(key)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 16,
                      backgroundColor: colors.card,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      {/* Preview first 3 avatars */}
                      <View style={{ flexDirection: 'row' }}>
                        {cat.avatars.slice(0, 3).map((a, i) => (
                          <ExpoImage
                            key={a.id}
                            source={{ uri: a.url }}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 18,
                              marginLeft: i > 0 ? -10 : 0,
                              borderWidth: 2,
                              borderColor: colors.card,
                            }}
                            contentFit="cover"
                          />
                        ))}
                      </View>
                      <View>
                        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>
                          {cat.label}
                        </Text>
                        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                          {cat.avatars.length} opções
                        </Text>
                      </View>
                    </View>
                    <ChevronRight size={18} color={colors.mutedForeground} />
                  </TouchableOpacity>
                ))}
            </ScrollView>
          ) : (
            // Avatar grid
            <FlatList
              data={avatarCatalog?.categories[avatarCategory]?.avatars ?? []}
              keyExtractor={(item: AvatarItem) => item.id}
              numColumns={3}
              contentContainerStyle={{ padding: 12 }}
              renderItem={({ item }: { item: AvatarItem }) => {
                const isSelected = profile?.avatar_url === item.url;
                return (
                  <TouchableOpacity
                    onPress={() => avatarMutation.mutate(item.url)}
                    style={{
                      flex: 1,
                      margin: 6,
                      alignItems: 'center',
                      opacity: avatarMutation.isPending ? 0.6 : 1,
                    }}
                    disabled={avatarMutation.isPending}
                  >
                    <View
                      style={{
                        borderWidth: 3,
                        borderColor: isSelected ? colors.primary : 'transparent',
                        borderRadius: 52,
                        padding: 2,
                      }}
                    >
                      <ExpoImage
                        source={{ uri: item.url }}
                        style={{ width: 88, height: 88, borderRadius: 44 }}
                        contentFit="cover"
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 11,
                        color: colors.mutedForeground,
                        marginTop: 4,
                        textAlign: 'center',
                      }}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </Modal>

      <AppDialog
        visible={!!deleteDialog}
        title="Remover"
        message="Confirma a remoção?"
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        destructive
        onConfirm={() => {
          deleteDialog?.action();
          setDeleteDialog(null);
        }}
        onDismiss={() => setDeleteDialog(null)}
      />
    </View>
  );
}
