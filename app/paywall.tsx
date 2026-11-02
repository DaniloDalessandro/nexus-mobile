/**
 * Tela de upgrade — exibida quando o usuário quer assinar um plano premium.
 * Mostra os 3 planos + opção de continuar no plano gratuito.
 */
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
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Check, X, Zap, Star, Crown, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { getAvailablePackages, purchasePackage, restorePurchases } from '@/services/subscription';
import type { PurchasesPackage } from 'react-native-purchases';

const { width: W } = Dimensions.get('window');

const GRAD_HEADER = ['hsl(258,90%,38%)', 'hsl(280,85%,48%)', 'hsl(300,80%,52%)'] as const;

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

type SlideId = 'free' | 'monthly' | 'quarterly' | 'yearly';

interface Slide {
  id: SlideId;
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
  productId: string | null; // null = plano gratuito
}

export default function PaywallScreen() {
  const colors = Colors.light;
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(2); // Trimestral por padrão
  const [loading, setLoading] = useState(false);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const loadMe = useAuthStore((s) => s.loadMe);

  useEffect(() => {
    getAvailablePackages().then(setPackages);
    setTimeout(() => {
      scrollRef.current?.scrollTo({ x: W * 2, animated: false });
    }, 50);
  }, []);

  const SLIDES: Slide[] = [
    {
      id: 'free',
      label: 'Grátis',
      price: 'R$ 0',
      period: 'acesso limitado',
      savings: null,
      badge: null,
      badgeColor: '#22c55e',
      icon: <Sparkles size={20} color="#22c55e" />,
      iconBg: '#dcfce7',
      borderColor: '#bbf7d0',
      features: FREE_FEATURES,
      ctaLabel: 'Continuar grátis',
      ctaGrad: ['#16a34a', '#22c55e'],
      productId: null,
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
      ctaLabel: 'Assinar Mensal',
      ctaGrad: ['#6b38f2', '#8b5cf6'],
      productId: 'nexusai_monthly',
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
      ctaLabel: 'Assinar Trimestral',
      ctaGrad: ['#6b38f2', '#a855f7'],
      productId: 'nexusai_quarterly',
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
      ctaLabel: 'Assinar Anual',
      ctaGrad: ['#d97706', '#f59e0b'],
      productId: 'nexusai_yearly',
    },
  ];

  const handleSelect = async (slide: Slide) => {
    // Plano gratuito — apenas redireciona sem compra
    if (!slide.productId) {
      router.replace('/(tabs)');
      return;
    }

    // Encontra o pacote RevenueCat correspondente
    const pkg = packages.find((p) => p.product.identifier === slide.productId);
    if (!pkg) {
      Alert.alert('Produto indisponível', 'Não foi possível carregar este plano. Tente novamente.');
      return;
    }

    setLoading(true);
    try {
      const { synced } = await purchasePackage(pkg);
      await loadMe(); // backend decide o acesso (has_active_subscription)
      if (!synced) {
        // Pago na loja, mas o servidor ainda não confirmou (fora do ar, chave ausente...).
        // O app tenta de novo sozinho ao abrir; "Restaurar compras" também resolve.
        Alert.alert(
          'Compra recebida',
          'Seu pagamento foi aprovado pela loja. A liberação do plano pode levar alguns minutos. Se não aparecer, toque em "Restaurar compras".',
        );
      }
      router.replace('/(tabs)');
    } catch (e: any) {
      if (e?.userCancelled) return; // usuário cancelou — silencioso
      Alert.alert('Erro na compra', 'Não foi possível processar o pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const { synced } = await restorePurchases();
      await loadMe();
      if (!synced) {
        Alert.alert(
          'Nenhuma assinatura ativa',
          'Não encontramos assinatura ativa nesta conta da loja, ou o servidor não conseguiu confirmar agora. Tente novamente em alguns minutos.',
        );
        return;
      }
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Erro', 'Não foi possível restaurar as compras.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={GRAD_HEADER}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={{ paddingTop: insets.top + 14, paddingHorizontal: 18, paddingBottom: 20 }}
      >
        <Text style={{ fontSize: 20, fontWeight: '800', color: 'white', marginBottom: 6 }}>
          Desbloqueie recursos premium
        </Text>
        <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 20 }}>
          Assine para acessar simulados, IA e análises avançadas, ou continue no plano gratuito.
        </Text>
      </LinearGradient>

      {/* Carousel de planos */}
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / W);
            setActiveIndex(idx);
          }}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {SLIDES.map((slide) => (
            <View key={slide.id} style={{ width: W, paddingHorizontal: 16, paddingTop: 20 }}>
              <View
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 18,
                  borderWidth: slide.id === 'quarterly' ? 2 : 1,
                  borderColor: slide.borderColor,
                  overflow: 'hidden',
                  elevation: slide.id === 'quarterly' ? 6 : 2,
                }}
              >
                {slide.badge && (
                  <View
                    style={{
                      backgroundColor: slide.badgeColor,
                      paddingVertical: 5,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '800', color: 'white' }}>
                      {slide.badge.toUpperCase()}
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
                        backgroundColor: slide.iconBg,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {slide.icon}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 17, fontWeight: '800', color: colors.foreground }}>
                        {slide.label}
                      </Text>
                      {slide.savings && (
                        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                          {slide.savings}
                        </Text>
                      )}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 22, fontWeight: '900', color: colors.foreground }}>
                        {slide.price}
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                        {slide.period}
                      </Text>
                    </View>
                  </View>

                  <View style={{ height: 1, backgroundColor: colors.border }} />

                  {/* Features */}
                  <View style={{ gap: 7 }}>
                    {slide.features.map((feat) => (
                      <View
                        key={feat.text}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
                      >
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
                    onPress={() => handleSelect(slide)}
                    activeOpacity={0.85}
                    disabled={loading}
                    style={{ borderRadius: 12, overflow: 'hidden' }}
                  >
                    <LinearGradient
                      colors={slide.ctaGrad}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        paddingVertical: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 12,
                      }}
                    >
                      {loading ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={{ color: 'white', fontWeight: '700', fontSize: 15 }}>
                          {slide.ctaLabel}
                        </Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Dots */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 6,
            paddingTop: 10,
            paddingBottom: 4,
          }}
        >
          {SLIDES.map((s, i) => (
            <Pressable
              key={s.id}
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

        {/* Restaurar compras */}
        <Pressable
          onPress={handleRestore}
          style={{ alignItems: 'center', paddingBottom: insets.bottom + 16, paddingTop: 8 }}
        >
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
            Já tem uma assinatura? Restaurar compras
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
