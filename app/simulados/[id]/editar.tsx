import { useEffect, useRef } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Select } from '@/components/ui/Select';
import { Separator } from '@/components/ui/Separator';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormSkeleton } from '@/components/ui/Skeletons';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { toastSuccess, toastError } from '@/components/ui/Toast';

interface FormValues {
  title: string;
  description: string;
  visibility: 'public' | 'private';
  is_indeterminate: boolean;
  start_date: string;
  end_date: string;
  time_limit_minutes: string;
  allowed_attempts: string;
  is_active: boolean;
}

export default function EditarSimuladoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();

  const { data: quiz, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

  const { control, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      visibility: 'public',
      is_indeterminate: true,
      start_date: '',
      end_date: '',
      time_limit_minutes: '',
      allowed_attempts: '',
      is_active: true,
    },
  });

  const dataLoaded = useRef(false);

  useEffect(() => {
    if (quiz && !dataLoaded.current) {
      reset({
        title: quiz.title,
        description: quiz.description ?? '',
        visibility: quiz.visibility,
        is_indeterminate: quiz.is_indeterminate,
        start_date: quiz.start_date ?? '',
        end_date: quiz.end_date ?? '',
        time_limit_minutes: quiz.time_limit_minutes?.toString() ?? '',
        allowed_attempts: quiz.allowed_attempts?.toString() ?? '',
        is_active: quiz.is_active,
      });
      dataLoaded.current = true;
    }
  }, [quiz, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<FormValues>) => {
      const payload: any = { ...data };
      if (typeof payload.time_limit_minutes === 'string') {
        payload.time_limit_minutes = payload.time_limit_minutes ? Number(payload.time_limit_minutes) : null;
      }
      if (typeof payload.allowed_attempts === 'string') {
        payload.allowed_attempts = payload.allowed_attempts ? Number(payload.allowed_attempts) : null;
      }
      return SimuladosAPI.update(id!, payload);
    },
    onSuccess: () => {
      toastSuccess('Simulado atualizado');
      queryClient.invalidateQueries({ queryKey: ['quiz', id] });
      router.back();
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const publishMutation = useMutation({
    mutationFn: () => SimuladosAPI.update(id!, { status: 'published' }),
    onSuccess: () => {
      toastSuccess('Simulado publicado');
      queryClient.invalidateQueries({ queryKey: ['quiz', id] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Editar" />
        <FormSkeleton />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Editar" />
        <EmptyState
          title="Erro ao carregar simulado"
          description={(error as any)?.message}
          actionLabel="Tentar novamente"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  if (!quiz) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Editar" />
        <EmptyState
          title="Simulado n\u00e3o encontrado"
          description="O simulado que voc\u00ea procura n\u00e3o existe ou foi removido."
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title="Editar Simulado" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-4 gap-4 pb-24"
          keyboardShouldPersistTaps="handled"
        >
        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Geral</Text>
          <Separator />
          <Controller
            control={control}
            name="title"
            rules={{ required: 'Título obrigatório' }}
            render={({ field }) => (
              <Input label="Título" value={field.value} onChangeText={field.onChange} error={errors.title?.message} accessibilityLabel="Título do simulado" />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <Input label="Descrição" value={field.value} onChangeText={field.onChange} multiline numberOfLines={3} accessibilityLabel="Descrição do simulado" />
            )}
          />
          <Controller
            control={control}
            name="visibility"
            render={({ field }) => (
              <Select
                label="Visibilidade"
                value={field.value}
                onChange={field.onChange}
                options={[
                  { label: 'Pública', value: 'public' },
                  { label: 'Privada', value: 'private' },
                ]}
              />
            )}
          />
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <View className="flex-row items-center justify-between">
                <Text className="text-foreground">Ativo</Text>
                <Switch value={field.value} onValueChange={field.onChange} />
              </View>
            )}
          />
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Datas</Text>
          <Separator />
          <Controller
            control={control}
            name="is_indeterminate"
            render={({ field }) => (
              <View className="flex-row items-center justify-between">
                <Text className="text-foreground">Sem prazo determinado</Text>
                <Switch value={field.value} onValueChange={field.onChange} />
              </View>
            )}
          />
          <Controller
            control={control}
            name="start_date"
            render={({ field }) => (
              <Input label="Início (YYYY-MM-DD)" value={field.value} onChangeText={field.onChange} accessibilityLabel="Data de início" />
            )}
          />
          <Controller
            control={control}
            name="end_date"
            render={({ field }) => (
              <Input label="Fim (YYYY-MM-DD)" value={field.value} onChangeText={field.onChange} accessibilityLabel="Data de término" />
            )}
          />
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Configurações</Text>
          <Separator />
          <Controller
            control={control}
            name="time_limit_minutes"
            render={({ field }) => (
              <Input label="Tempo limite (min)" keyboardType="numeric" value={field.value} onChangeText={field.onChange} accessibilityLabel="Tempo limite em minutos" />
            )}
          />
          <Controller
            control={control}
            name="allowed_attempts"
            render={({ field }) => (
              <Input label="Tentativas (0 = ilimitado)" keyboardType="numeric" value={field.value} onChangeText={field.onChange} accessibilityLabel="Número de tentativas" />
            )}
          />
        </Card>

        <Button onPress={handleSubmit((d) => updateMutation.mutate(d))} loading={updateMutation.isPending} size="lg" accessibilityLabel="Salvar alterações">
          Salvar alterações
        </Button>

        {quiz?.status === 'draft' && (
          <Button
            variant="secondary"
            onPress={() => publishMutation.mutate()}
            loading={publishMutation.isPending}
            accessibilityLabel="Publicar simulado"
          >
            <Text className="text-foreground font-semibold">Publicar simulado</Text>
          </Button>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
