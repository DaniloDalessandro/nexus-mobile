import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Sparkles, X } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { dismissFreePlanBanner, isFreePlanBannerDismissed } from '@/services/freePlanBanner';

const BRAND = '#6b38f2';

/**
 * Aviso para usuários no plano gratuito sem acesso a simulados, exibido logo
 * acima da barra de abas. Aparece uma vez por login: depois de fechado, só
 * volta no próximo login (ver services/freePlanBanner.ts).
 */
export function FreePlanBanner() {
  const user = useAuthStore((s) => s.user);
  const hasSimuladoAccess = useAuthStore(
    (s) => s.canAccessSimulados === true || s.hasActiveSubscription || s.roles.includes('admin'),
  );
  const { colors } = useColorScheme();
  const userId = user?.id ? String(user.id) : null;
  // Resultado da verificação, sempre atrelado ao usuário a que se refere
  const [checked, setChecked] = useState<{ userId: string; dismissed: boolean } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    isFreePlanBannerDismissed(userId).then((dismissed) => {
      if (active) setChecked({ userId, dismissed });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  // null = ainda não verificado para este usuário (evita o aviso "piscar")
  const dismissed = checked && checked.userId === userId ? checked.dismissed : null;
  if (!userId || hasSimuladoAccess || dismissed !== false) return null;

  const handleClose = () => {
    setChecked({ userId, dismissed: true });
    dismissFreePlanBanner(userId);
  };

  return (
    <View
      accessibilityRole="summary"
      testID="free-plan-banner"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingLeft: 14,
        paddingRight: 6,
        paddingVertical: 8,
        backgroundColor: 'rgba(107, 56, 242, 0.08)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(107, 56, 242, 0.15)',
      }}
    >
      <Sparkles color={BRAND} size={14} />
      <Pressable
        style={{ flex: 1 }}
        testID="free-plan-banner-link"
        onPress={() => router.push('/paywall')}
        accessibilityRole="link"
        accessibilityHint="Abre os planos de assinatura"
      >
        <Text style={{ fontSize: 13, color: colors.foreground }} numberOfLines={2}>
          Você está no <Text style={{ fontWeight: '700', color: BRAND }}>plano gratuito</Text>.{' '}
          <Text style={{ color: BRAND, textDecorationLine: 'underline' }}>
            Assine para desbloquear simulados, IA e muito mais.
          </Text>
        </Text>
      </Pressable>
      <Pressable
        onPress={handleClose}
        accessibilityRole="button"
        accessibilityLabel="Fechar aviso"
        hitSlop={10}
        style={{ padding: 6, borderRadius: 8 }}
      >
        <X color={BRAND} size={14} />
      </Pressable>
    </View>
  );
}
