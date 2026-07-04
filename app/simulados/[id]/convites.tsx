import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { Send, Trash2, Check, X, Clock } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuizListSkeleton } from '@/components/ui/Skeletons';
import { SimuladosAPI } from '@/api/simulados';
import { useColorScheme } from '@/hooks/useColorScheme';
import { formatDate, formatRelative } from '@/utils/date';
import { QuizInvite } from '@/types/quiz';
import { toastSuccess, toastError } from '@/components/ui/Toast';

export default function ConvitesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');

  const { data: invites, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['invites', id],
    queryFn: () => SimuladosAPI.invites(id!),
    enabled: !!id,
  });

  const sendMutation = useMutation({
    mutationFn: (email: string) => SimuladosAPI.sendInvite(id!, email),
    onSuccess: () => {
      toastSuccess('Convite enviado');
      setEmail('');
      queryClient.invalidateQueries({ queryKey: ['invites', id] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const revokeMutation = useMutation({
    mutationFn: (inviteId: string) => SimuladosAPI.revokeInvite(id!, inviteId),
    onSuccess: () => {
      toastSuccess('Convite revogado');
      queryClient.invalidateQueries({ queryKey: ['invites', id] });
    },
    onError: (err: any) => toastError('Erro', err.message),
  });

  const handleSend = () => {
    if (!email.trim()) return;
    sendMutation.mutate(email.trim());
  };

  const statusVariant = (status: QuizInvite['status']) => {
    switch (status) {
      case 'accepted': return 'success';
      case 'declined': return 'destructive';
      case 'revoked': return 'secondary';
      default: return 'warning';
    }
  };

  const statusLabel = (status: QuizInvite['status']) => {
    switch (status) {
      case 'accepted': return 'Aceito';
      case 'declined': return 'Recusado';
      case 'revoked': return 'Revogado';
      default: return 'Pendente';
    }
  };

  return (
    <View className="flex-1 bg-background">
      <Header title="Convites" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerClassName="px-4 py-4 gap-4" keyboardShouldPersistTaps="handled">
        <Card className="gap-2">
          <Text className="text-base font-semibold text-foreground">Enviar novo convite</Text>
          <Input
            label="E-mail"
            placeholder="convidado@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Button onPress={handleSend} loading={sendMutation.isPending} accessibilityLabel="Enviar convite">
            <View className="flex-row items-center gap-2">
              <Send size={16} color={colors.primaryForeground} />
              <Text className="text-primary-foreground font-semibold">Enviar</Text>
            </View>
          </Button>
        </Card>

        <View>
          <Text className="text-base font-semibold text-foreground mb-2">
            Convites enviados
          </Text>
          {isLoading ? (
            <QuizListSkeleton />
          ) : isError ? (
            <EmptyState
              title="Erro ao carregar convites"
              description={(error as any)?.message}
              actionLabel="Tentar novamente"
              onAction={() => refetch()}
            />
          ) : !invites || invites.length === 0 ? (
            <EmptyState
              title="Nenhum convite enviado"
              description="Envie convites para outros usuários participarem do simulado"
            />
          ) : (
            <View className="gap-2">
              {invites.map((inv) => (
                <Card key={inv.id} className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-foreground font-medium">
                      {inv.email}
                    </Text>
                    <Badge variant={statusVariant(inv.status)}>
                      {statusLabel(inv.status)}
                    </Badge>
                  </View>
                  <Text className="text-xs text-muted-foreground">
                    Convidado por {inv.creator_name}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {formatRelative(inv.created_at)}
                  </Text>
                  {inv.status === 'pending' && (
                    <Pressable
                      onPress={() => revokeMutation.mutate(inv.id)}
                      accessibilityRole="button"
                      accessibilityLabel="Revogar convite"
                      className="flex-row items-center gap-1 self-end"
                    >
                      <Trash2 size={14} color={colors.destructive} />
                      <Text className="text-destructive text-sm">Revogar</Text>
                    </Pressable>
                  )}
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
