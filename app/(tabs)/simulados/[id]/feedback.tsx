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
import { Send, Brain, Sparkles, ChevronLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChatSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { ParticipationAPI } from '@/api/participation';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SimuladosAPI } from '@/api/simulados';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;
const GRAD_BRAND = ['hsl(258, 90%, 62%)', 'hsl(300, 88%, 60%)', 'hsl(324, 92%, 64%)'] as const;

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

  const { data: quiz } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => SimuladosAPI.detail(id!),
    enabled: !!id,
  });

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
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Desculpe, ocorreu um erro. Tente novamente.' },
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
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={22} color="#fff" strokeWidth={2.5} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Análise de Desempenho</Text>
          </View>
        </LinearGradient>
        <ChatSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={GRAD_DEEP} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={22} color="#fff" strokeWidth={2.5} />
            </Pressable>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Análise de Desempenho</Text>
          </View>
        </LinearGradient>
        <EmptyState title="Erro" description={(error as Error).message} actionLabel="Voltar" onAction={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header — gradient-brand-deep */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 16, paddingHorizontal: 18, paddingBottom: 14 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: 38, height: 38, borderRadius: 11,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.8 : 1, flexShrink: 0,
            })}
          >
            <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
          </Pressable>

          {/* Brain icon badge */}
          <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Brain size={20} color="#fff" strokeWidth={2} />
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: -0.01 }}>
              Análise de Desempenho
            </Text>
            {quiz?.title && (
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 1 }} numberOfLines={1}>
                {quiz.title}
              </Text>
            )}
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 12 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((m, i) => (
            <View
              key={i}
              style={{
                maxWidth: '85%',
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                padding: 11,
                paddingHorizontal: 13,
                borderRadius: 18,
                backgroundColor: m.role === 'user' ? colors.primary : colors.card,
                borderWidth: m.role === 'user' ? 0 : 1,
                borderColor: colors.border,
                shadowColor: 'hsl(280,60%,40%)',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 12,
                elevation: 2,
              }}
            >
              {m.role === 'assistant' && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <Sparkles size={13} color={colors.primary} />
                  <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '700' }}>IA</Text>
                </View>
              )}
              <Text style={{
                fontSize: 14, lineHeight: 21,
                color: m.role === 'user' ? '#fff' : colors.foreground,
              }}>
                {m.content}
              </Text>
            </View>
          ))}

          {sendMutation.isPending && (
            <View style={{
              alignSelf: 'flex-start', padding: 13, borderRadius: 18,
              backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
            }}>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.mutedForeground }} />
                ))}
              </View>
            </View>
          )}

          {messages.length <= 1 && (
            <View style={{ gap: 8, marginTop: 6 }}>
              <Text style={{ fontSize: 11, color: colors.mutedForeground, fontWeight: '600' }}>Sugestões:</Text>
              {suggestions.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => send(s)}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 9,
                    borderRadius: 99, borderWidth: 1, borderColor: colors.border,
                    backgroundColor: pressed ? `${colors.primary}08` : colors.card,
                  })}
                >
                  <Text style={{ fontSize: 13, fontWeight: '500', color: colors.foreground }}>{s}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Input bar */}
        <View style={{
          flexDirection: 'row', alignItems: 'flex-end', gap: 8,
          paddingHorizontal: 14, paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, 8) + 6,
          borderTopWidth: 1, borderTopColor: colors.border,
          backgroundColor: colors.card,
        }}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Pergunte sobre seu desempenho..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            style={{
              flex: 1, paddingHorizontal: 14, paddingVertical: 11,
              borderRadius: 14, borderWidth: 1.5, borderColor: colors.border,
              backgroundColor: colors.background,
              fontSize: 14, color: colors.foreground,
              maxHeight: 90, lineHeight: 20,
            }}
          />
          <Pressable
            onPress={() => send(input)}
            disabled={!input.trim() || sendMutation.isPending}
            style={({ pressed }) => ({
              width: 46, height: 46, borderRadius: 14,
              overflow: 'hidden',
              opacity: (!input.trim() || sendMutation.isPending) ? 0.5 : pressed ? 0.85 : 1,
            })}
          >
            <LinearGradient
              colors={!input.trim() || sendMutation.isPending ? [colors.muted, colors.muted] : GRAD_BRAND}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 14 }}
            >
              <Send size={19} color={!input.trim() ? colors.mutedForeground : '#fff'} strokeWidth={2.2} />
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
