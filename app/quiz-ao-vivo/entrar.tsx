import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, KeyRound, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LiveQuizAPI } from '@/api/liveQuiz';
import { toastError } from '@/components/ui/Toast';

const GRAD = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

export default function EntrarLiveQuizScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState('');

  const joinMutation = useMutation({
    mutationFn: (c: string) => LiveQuizAPI.joinByCode(c),
    onSuccess: (quiz) => {
      router.replace(`/quiz-ao-vivo/${quiz.id}/sala` as any);
    },
    onError: (err: any) => toastError('Código inválido', err.message),
  });

  const handleJoin = () => {
    const clean = code.replace(/\D/g, '');
    if (clean.length !== 6) {
      toastError('Código inválido', 'O PIN deve ter 6 dígitos.');
      return;
    }
    joinMutation.mutate(clean);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* Header */}
      <LinearGradient colors={GRAD} start={{ x: 0.16, y: 1 }} end={{ x: 0.84, y: 0 }}>
        <View style={{ paddingTop: insets.top + 12, paddingBottom: 28, paddingHorizontal: 20 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginBottom: 16 }}
          >
            <ArrowLeft size={22} color="#fff" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#fff' }}>Entrar por PIN</Text>
          <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
            Digite o código de 6 dígitos compartilhado pelo criador
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Icon */}
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + '18' }]}>
          <KeyRound size={36} color={colors.primary} strokeWidth={2} />
        </View>

        {/* PIN input */}
        <View style={{ width: '100%', gap: 16 }}>
          <Text style={[styles.label, { color: colors.foreground }]}>Código PIN</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: code.length > 0 ? colors.primary : colors.border,
                color: colors.foreground,
              },
            ]}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor={colors.mutedForeground}
            textAlign="center"
            returnKeyType="go"
            onSubmitEditing={handleJoin}
            autoFocus
          />
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            {code.length}/6 dígitos
          </Text>
        </View>

        {/* Join button */}
        <TouchableOpacity
          onPress={handleJoin}
          disabled={joinMutation.isPending || code.replace(/\D/g, '').length !== 6}
          activeOpacity={0.82}
          style={[
            styles.joinBtn,
            {
              backgroundColor: colors.primary,
              opacity: joinMutation.isPending || code.replace(/\D/g, '').length !== 6 ? 0.5 : 1,
            },
          ]}
        >
          {joinMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Zap size={20} color="#fff" strokeWidth={2.5} />
              <Text style={styles.joinBtnText}>Entrar na sala</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  input: {
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 12,
    paddingHorizontal: 16,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
  },
  joinBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
