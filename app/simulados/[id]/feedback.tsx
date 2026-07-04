import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Send, Brain, Sparkles } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChatSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/utils/cn';

interface ChatMsg {
  role: 'assistant' | 'user';
  content: string;
}

export default function FeedbackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const { data: performance, isLoading, error } = useQuery({
    queryKey: ['meu-desempenho', id],
    queryFn: () => ParticipationAPI.myPerformance(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (performance) {
      setMessages([
        {
          role: 'assistant',
          content:
            'Olá! Analisei seu desempenho. Você acertou ' +
            (performance.percentage ?? 0).toFixed(0) +
            '% das questões. Pergunte algo como "Onde errei mais?" ou "Como melhorar?".',
        },
      ]);
    }
  }, [performance]);

  const sendMutation = useMutation({
    mutationFn: (msg: string) =>
      ParticipationAPI.feedback(id!, msg, messages.slice(-12)),
    onSuccess: (res) => {
      setMessages((prev) => [...prev, { role: 'assistant', content: res.response }]);
    },
    onError: (err: any) => {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.' },
      ]);
    },
  });

  const send = (text: string) => {
    if (!text.trim() || sendMutation.isPending) return;
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    sendMutation.mutate(text);
  };

  const suggestions = [
    'Onde errei mais?',
    'Como melhorar meu desempenho?',
    'Análise por disciplina',
  ];

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Análise de Desempenho" />
        <ChatSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-background">
        <Header title="Análise de Desempenho" />
        <EmptyState
          title="Erro"
          description={(error as Error).message}
          actionLabel="Voltar"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Header title="Análise de Desempenho" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="px-4 py-4 gap-3"
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.map((m, i) => (
            <View
              key={i}
              className={cn(
                'max-w-[85%] p-3 rounded-2xl',
                m.role === 'user'
                  ? 'self-end bg-primary'
                  : 'self-start bg-card border border-border',
              )}
            >
              {m.role === 'assistant' && (
                <View className="flex-row items-center gap-1 mb-1">
                  <Sparkles size={14} color={colors.primary} />
                  <Text className="text-xs text-primary font-semibold">IA</Text>
                </View>
              )}
              <Text
                className={m.role === 'user' ? 'text-primary-foreground' : 'text-foreground'}
              >
                {m.content}
              </Text>
            </View>
          ))}

          {sendMutation.isPending && (
            <View className="self-start bg-card border border-border p-3 rounded-2xl">
              <View className="flex-row gap-1">
                <View className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse" />
                <View className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse" />
                <View className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse" />
              </View>
            </View>
          )}

          {messages.length <= 1 && (
            <View className="gap-2 mt-3">
              <Text className="text-xs text-muted-foreground">Sugestões:</Text>
              {suggestions.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => send(s)}
                  className="px-3 py-2 rounded-full bg-muted self-start"
                  accessibilityRole="button"
                >
                  <Text className="text-sm text-foreground">{s}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={{ paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }} className="flex-row items-center gap-2 p-3 border-t border-border bg-card">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Pergunte sobre seu desempenho..."
            placeholderTextColor={colors.mutedForeground}
            className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-foreground"
            multiline
          />
          <Button onPress={() => send(input)} disabled={!input.trim() || sendMutation.isPending} accessibilityLabel="Enviar mensagem">
            <Send size={18} color={colors.primaryForeground} />
          </Button>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
