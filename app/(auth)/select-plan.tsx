import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TouchableOpacity,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Check, X, Sparkles, Zap, Star, Crown } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

const { width: W } = Dimensions.get('window');

const GRAD_HEADER = ['hsl(258,90%,38%)', 'hsl(280,85%,48%)', 'hsl(300,80%,52%)'] as const;

/* ── Planos ─────────────────────────────────────────────────────────────────── */
type PlanId = 'free' | 'monthly' | 'quarterly' | 'yearly';

interface Plan {
  id: PlanId;
  label: string;
  price: string;
  period: string;
  savings: string | null;
  badge: string | null;
  badgeColor: string;
  icon: React.ReactNode;
  iconBg: string;
  borderColor: string;
  features: { text: string; included: boolean }[];
  ctaLabel: string;
  ctaGrad: readonly [string, string];
}

const FREE_FEATURES = [
  { text: 'Quizzes ao vivo', included: true },
  { text: 'Participar em quizzes', included: true },
  { text: 'Criar quizzes básicos', included: true },
  { text: 'Ranking em tempo real', included: true },
  { text: 'Simulados completos', included: false },
  { text: 'Recursos de IA', included: false },
  { text: 'Geração de questões', included: false },
  { text: 'Análise de desempenho', included: false },
  { text: 'Plano de estudos', included: false },
];

const PAID_FEATURES = [
  { text: 'Quizzes ao vivo', included: true },
  { text: 'Participar em quizzes', included: true },
  { text: 'Criar quizzes básicos', included: true },
  { text: 'Ranking em tempo real', included: true },
  { text: 'Simulados completos', included: true },
  { text: 'Recursos de IA', included: true },
  { text: 'Geração de questões', included: true },
  { text: 'Análise de desempenho', included: true },
  { text: 'Plano de estudos', included: true },
];

const PLANS: Plan[] = [
  {
    id: 'free',
    label: 'Grátis',
    price: 'R$ 0',
    period: 'para sempre',
    savings: null,
    badge: null,
    badgeColor: '#22c55e',
    icon: <Sparkles size={20} color="#22c55e" />,
    iconBg: '#dcfce7',
    borderColor: '#bbf7d0',
    features: FREE_FEATURES,
    ctaLabel: 'Começar grátis',
    ctaGrad: ['#16a34a', '#22c55e'],
  },
  {
    id: 'monthly',
    label: 'Mensal',
    price: 'R$ 29,90',
    period: '/mês',
    savings: null,
    badge: null,
    badgeColor: '#6b38f2',
    icon: <Zap size={20} color="#6b38f2" />,
    iconBg: '#ede9fe',
    borderColor: '#ddd6fe',
    features: PAID_FEATURES,
    ctaLabel: 'Escolher Mensal',
    ctaGrad: ['#6b38f2', '#8b5cf6'],
  },
  {
    id: 'quarterly',
    label: 'Trimestral',
    price: 'R$ 79,90',
    period: '/trimestre',
    savings: 'Equivale a R$ 26,63/mês',
    badge: 'Mais popular',
    badgeColor: '#6b38f2',
    icon: <Star size={20} color="#f59e0b" />,
    iconBg: '#fef3c7',
    borderColor: '#6b38f2',
    features: PAID_FEATURES,
    ctaLabel: 'Escolher Trimestral',
    ctaGrad: ['#6b38f2', '#a855f7'],
  },
  {
    id: 'yearly',
    label: 'Anual',
    price: 'R$ 299,90',
    period: '/ano',
    savings: 'Equivale a R$ 24,99/mês',
    badge: 'Melhor valor',
    badgeColor: '#f59e0b',
    icon: <Crown size={20} color="#f59e0b" />,
    iconBg: '#fef3c7',
    borderColor: '#fde68a',
    features: PAID_FEATURES,
    ctaLabel: 'Escolher Anual',
    ctaGrad: ['#d97706', '#f59e0b'],
  },
];

/* ── Main ───────────────────────────────────────────────────────────────────── */
export default function SelectPlanScreen() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(2); // default: Trimestral
  const scrollRef = useRef<ScrollView>(null);

  const headerOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);

  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 380 });
    contentOpacity.value = withDelay(120, withTiming(1, { duration: 350 }));
    // Start at Trimestral (index 2)
    const t = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: W * 2, animated: false });
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const headerStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value }));

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setActiveIndex(idx);
  };

  const handleSelectPlan = (planId: PlanId) => {
    router.push(`/(auth)/register?plan=${planId}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <Animated.View style={headerStyle}>
        <LinearGradient
          colors={GRAD_HEADER}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={{
            paddingTop: insets.top + 14,
            paddingHorizontal: 18,
            paddingBottom: 20,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <Pressable
              onPress={() => router.replace('/(auth)/login')}
              style={({ pressed }) => ({
                width: 38,
                height: 38,
                borderRadius: 11,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.22)',
                backgroundColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ArrowLeft size={18} color="white" />
            </Pressable>
            <Text style={{ fontSize: 18, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
              Escolha seu plano
            </Text>
          </View>

          <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 20 }}>
            Selecione o plano que melhor se encaixa na sua rotina de estudos.
          </Text>
        </LinearGradient>
      </Animated.View>

      {/* Carousel */}
      <Animated.View style={[{ flex: 1 }, contentStyle]}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {PLANS.map((plan) => (
            <View
              key={plan.id}
              style={{ width: W, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 8 }}
            >
              <PlanCard plan={plan} colors={colors} onSelect={handleSelectPlan} />
            </View>
          ))}
        </ScrollView>

        {/* Dots */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 6,
            paddingTop: 10,
            paddingBottom: 8,
          }}
        >
          {PLANS.map((plan, i) => (
            <Pressable
              key={plan.id}
              onPress={() => scrollRef.current?.scrollTo({ x: W * i, animated: true })}
              hitSlop={8}
            >
              <View
                style={{
                  width: i === activeIndex ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i === activeIndex ? colors.primary : colors.border,
                }}
              />
            </Pressable>
          ))}
        </View>

        <Text
          style={{
            textAlign: 'center',
            fontSize: 11,
            color: colors.mutedForeground,
            lineHeight: 16,
            paddingHorizontal: 24,
            paddingBottom: insets.bottom + 16,
          }}
        >
          Os planos pagos incluem 3 meses de teste gratuito. Sem cobrança automática ao fim do
          período de teste.
        </Text>
      </Animated.View>
    </View>
  );
}

/* ── Plan Card ─────────────────────────────────────────────────────────────── */
function PlanCard({
  plan,
  colors,
  onSelect,
}: {
  plan: Plan;
  colors: (typeof Colors)['light'];
  onSelect: (id: PlanId) => void;
}) {
  const isHighlighted = plan.id === 'quarterly';

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 18,
        borderWidth: isHighlighted ? 2 : 1,
        borderColor: plan.borderColor,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: isHighlighted ? 4 : 2 },
        shadowOpacity: isHighlighted ? 0.12 : 0.06,
        shadowRadius: isHighlighted ? 12 : 6,
        elevation: isHighlighted ? 6 : 2,
      }}
    >
      {/* Badge */}
      {plan.badge && (
        <View
          style={{
            backgroundColor: plan.badgeColor,
            paddingVertical: 5,
            paddingHorizontal: 14,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '800', color: 'white', letterSpacing: 0.5 }}>
            {plan.badge.toUpperCase()}
          </Text>
        </View>
      )}

      <View style={{ padding: 18, gap: 14 }}>
        {/* Header row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: plan.iconBg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {plan.icon}
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 17,
                fontWeight: '800',
                color: colors.foreground,
                letterSpacing: -0.2,
              }}
            >
              {plan.label}
            </Text>
            {plan.savings && (
              <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                {plan.savings}
              </Text>
            )}
          </View>
          {/* Price */}
          <View style={{ alignItems: 'flex-end' }}>
            <Text
              style={{
                fontSize: 22,
                fontWeight: '900',
                color: colors.foreground,
                letterSpacing: -0.5,
              }}
            >
              {plan.price}
            </Text>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{plan.period}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={{ height: 1, backgroundColor: colors.border }} />

        {/* Features */}
        <View style={{ gap: 7 }}>
          {plan.features.map((feat) => (
            <View key={feat.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: feat.included ? '#dcfce7' : '#fee2e2',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {feat.included ? (
                  <Check size={11} color="#16a34a" strokeWidth={2.5} />
                ) : (
                  <X size={11} color="#dc2626" strokeWidth={2.5} />
                )}
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: feat.included ? colors.foreground : colors.mutedForeground,
                  fontWeight: feat.included ? '500' : '400',
                  textDecorationLine: feat.included ? 'none' : 'line-through',
                }}
              >
                {feat.text}
              </Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => onSelect(plan.id)}
          activeOpacity={0.85}
          style={{ borderRadius: 12, overflow: 'hidden' }}
        >
          <LinearGradient
            colors={plan.ctaGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 12,
            }}
          >
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>{plan.ctaLabel}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}
