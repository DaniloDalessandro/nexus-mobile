import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  Switch,
  Platform,
  Linking,
  SectionListRenderItemInfo,
} from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useState, useMemo, useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  LogOut,
  Bell,
  Lock,
  ChevronRight,
  Palette,
  Shield,
  User,
  Info,
  Star,
  HelpCircle,
  FileText,
  Zap,
  Brain,
  CreditCard,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useThemeStore, ThemeMode } from '@/store/themeStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProfileSkeleton } from '@/components/ui/Skeletons';
import { logout } from '@/api/auth';
import { getApiHost } from '@/api/client';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Versão do app (app.json → expo.version), embutida no build.
const APP_VERSION = Constants.expoConfig?.version ?? '—';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

type RightType = 'chevron' | 'switch' | 'theme-label' | 'version' | 'none';

export type MenuItem = {
  id: string;
  title: string;
  Icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  onPress?: () => void;
  rightType: RightType;
};

export type MenuSection = {
  title: string;
  data: MenuItem[];
};

/* ─── ItemRow ─────────────────────────────────────────────────────────────── */
function ItemRow({
  item,
  isLast,
  notificationsEnabled,
  setNotificationsEnabled,
  themeLabel,
  colors,
}: {
  item: MenuItem;
  isLast: boolean;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
  themeLabel: string;
  colors: any;
}) {
  const right = (() => {
    switch (item.rightType) {
      case 'switch':
        return (
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: colors.muted, true: '#22c55e' }}
            thumbColor="white"
          />
        );
      case 'theme-label':
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                backgroundColor: colors.muted,
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.mutedForeground }}>
                {themeLabel}
              </Text>
            </View>
            <ChevronRight size={16} color={colors.mutedForeground} strokeWidth={2} />
          </View>
        );
      case 'version':
        return (
          <Text style={{ fontSize: 13, color: colors.mutedForeground, fontWeight: '500' }}>
            {APP_VERSION}
          </Text>
        );
      case 'none':
        return null;
      default:
        return <ChevronRight size={16} color={colors.mutedForeground} strokeWidth={2} />;
    }
  })();

  const inner = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        minHeight: 60,
        gap: 14,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: colors.border,
      }}
    >
      {/* Icon badge */}
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: item.iconBg,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <item.Icon size={20} color={item.iconColor} strokeWidth={2} />
      </View>

      {/* Title */}
      <Text
        style={{
          flex: 1,
          fontSize: 15,
          fontWeight: '600',
          color: colors.foreground,
          letterSpacing: -0.1,
        }}
        numberOfLines={1}
      >
        {item.title}
      </Text>

      {/* Right */}
      {right}
    </View>
  );

  if (!item.onPress || item.rightType === 'switch' || item.rightType === 'version') {
    return <View>{inner}</View>;
  }

  return (
    <TouchableOpacity onPress={item.onPress} activeOpacity={0.75}>
      {inner}
    </TouchableOpacity>
  );
}

/* ─── MenuScreen ──────────────────────────────────────────────────────────── */
export default function MenuScreen() {
  const { user, profile, isAdmin, isCreator } = useAuth();
  const { hasActiveSubscription } = useSubscription();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { mode: themeMode, setMode: setThemeMode } = useThemeStore();

  const themeModeLabel: Record<ThemeMode, string> = {
    light: 'Claro',
    dark: 'Escuro',
    system: 'Sistema',
  };

  const cycleTheme = useCallback(() => {
    const next: Record<ThemeMode, ThemeMode> = { light: 'dark', dark: 'system', system: 'light' };
    setThemeMode(next[themeMode]);
  }, [themeMode, setThemeMode]);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const avatarUrl = profile?.avatar_url
    ? profile.avatar_url.startsWith('http')
      ? profile.avatar_url
      : `${getApiHost()}${profile.avatar_url}`
    : null;

  const sections: MenuSection[] = useMemo(
    () => [
      {
        title: 'Funcionalidades',
        data: [
          {
            id: 'quiz-ao-vivo',
            title: 'Quiz ao Vivo',
            Icon: Zap,
            iconBg: 'rgba(168,85,247,0.14)',
            iconColor: '#9333ea',
            onPress: () => router.push('/quiz-ao-vivo' as any),
            rightType: 'chevron' as const,
          },
          {
            id: 'planos',
            title: 'Planos de Estudo',
            Icon: Brain,
            iconBg: 'rgba(99,102,241,0.14)',
            iconColor: '#4338ca',
            onPress: () => router.push('/(tabs)/planos' as any),
            rightType: 'chevron' as const,
          },
        ],
      },
      {
        title: 'Perfil',
        data: [
          {
            id: 'editar',
            title: 'Editar dados pessoais',
            Icon: User,
            iconBg: 'rgba(107,56,242,0.14)',
            iconColor: '#6b38f2',
            onPress: () => router.push('/editar-perfil'),
            rightType: 'chevron',
          },
          ...(!hasActiveSubscription
            ? [
                {
                  id: 'assinar',
                  title: 'Assinar plano premium',
                  Icon: CreditCard,
                  iconBg: 'rgba(107,56,242,0.14)',
                  iconColor: '#6b38f2',
                  onPress: () => router.push('/paywall' as any),
                  rightType: 'chevron' as const,
                },
              ]
            : []),
        ],
      },
      {
        title: 'Segurança',
        data: [
          {
            id: 'senha',
            title: 'Trocar senha',
            Icon: Lock,
            iconBg: 'rgba(245,158,11,0.14)',
            iconColor: '#b45309',
            onPress: () => router.push('/trocar-senha'),
            rightType: 'chevron',
          },
          {
            id: 'privacidade',
            title: 'Privacidade e Segurança',
            Icon: Shield,
            iconBg: 'rgba(239,68,68,0.12)',
            iconColor: '#dc2626',
            onPress: () => router.push('/privacidade-seguranca'),
            rightType: 'chevron',
          },
        ],
      },
      {
        title: 'Configurações',
        data: [
          {
            id: 'notificacoes',
            title: 'Notificações',
            Icon: Bell,
            iconBg: 'rgba(34,197,94,0.14)',
            iconColor: '#16a34a',
            rightType: 'switch',
          },
          {
            id: 'tema',
            title: 'Tema do aplicativo',
            Icon: Palette,
            iconBg: 'rgba(99,102,241,0.14)',
            iconColor: '#4338ca',
            onPress: cycleTheme,
            rightType: 'theme-label',
          },
        ],
      },
      {
        title: 'Sobre',
        data: [
          {
            id: 'avaliar',
            title: 'Avaliar o aplicativo',
            Icon: Star,
            iconBg: 'rgba(251,191,36,0.18)',
            iconColor: '#d97706',
            onPress: () => {
              const url =
                Platform.OS === 'ios'
                  ? 'itms-apps://apps.apple.com/app/id0000000000?action=write-review'
                  : 'market://details?id=com.nexusai.app';
              Linking.openURL(url).catch(() =>
                Linking.openURL(
                  Platform.OS === 'ios'
                    ? 'https://apps.apple.com/app/id0000000000'
                    : 'https://play.google.com/store/apps/details?id=com.nexusai.app',
                ),
              );
            },
            rightType: 'chevron',
          },
          {
            id: 'ajuda',
            title: 'Central de ajuda',
            Icon: HelpCircle,
            iconBg: 'rgba(14,165,233,0.14)',
            iconColor: '#0284c7',
            onPress: () => router.push('/ajuda'),
            rightType: 'chevron',
          },
          {
            id: 'termos',
            title: 'Termos de uso',
            Icon: FileText,
            iconBg: 'rgba(100,116,139,0.14)',
            iconColor: '#475569',
            onPress: () => router.push('/termos-de-uso'),
            rightType: 'chevron',
          },
          {
            id: 'versao',
            title: 'Versão do aplicativo',
            Icon: Info,
            iconBg: 'rgba(100,116,139,0.10)',
            iconColor: '#64748b',
            rightType: 'version',
          },
        ],
      },
    ],
    [cycleTheme, hasActiveSubscription],
  );

  if (!profile) return <ProfileSkeleton />;

  const ListHeader = (
    <>
      {/* Gradient header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 20,
          paddingBottom: 56,
          paddingHorizontal: 20,
          alignItems: 'center',
        }}
      ></LinearGradient>

      {/* Avatar card overlapping */}
      <View style={{ paddingHorizontal: 20, marginTop: -52, marginBottom: 8 }}>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingTop: 22,
            paddingBottom: 18,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.1,
            shadowRadius: 16,
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              borderWidth: 3,
              borderColor: '#6b38f2' + '30',
              borderRadius: 52,
              padding: 2,
            }}
          >
            <Avatar url={avatarUrl} name={profile?.full_name} size={72} />
          </View>

          <View style={{ alignItems: 'center', gap: 3 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.foreground }}>
              {profile?.full_name || '—'}
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
              {user?.email || '—'}
            </Text>
          </View>

          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}
          >
            {isAdmin && <Badge variant="default">Admin</Badge>}
            {isCreator && !isAdmin && <Badge variant="secondary">Criador</Badge>}
            <Badge variant="outline">Participante</Badge>
          </View>
        </View>
      </View>
    </>
  );

  const ListFooter = (
    <View style={{ paddingHorizontal: 20, marginTop: 8, marginBottom: insets.bottom + 24 }}>
      <TouchableOpacity
        onPress={handleLogout}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel="Sair da conta"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          borderRadius: 14,
          paddingVertical: 15,
          borderWidth: 1.5,
          borderColor: 'rgba(239,68,68,0.3)',
          backgroundColor: 'rgba(239,68,68,0.07)',
          marginTop: 8,
        }}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: 'rgba(239,68,68,0.12)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LogOut size={16} color="#dc2626" strokeWidth={2} />
        </View>
        <Text style={{ color: '#dc2626', fontWeight: '700', fontSize: 15 }}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SectionList
      style={{ flex: 1, backgroundColor: colors.background }}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeader}
      ListFooterComponent={ListFooter}
      renderSectionHeader={({ section }) => (
        <Text
          style={{
            fontSize: 11,
            fontWeight: '700',
            color: colors.mutedForeground,
            letterSpacing: 0.8,
            textTransform: 'uppercase',
            paddingHorizontal: 20,
            marginTop: 24,
            marginBottom: 8,
          }}
        >
          {section.title}
        </Text>
      )}
      renderSectionFooter={() => <View />}
      renderItem={({ item, index, section }: SectionListRenderItemInfo<MenuItem>) => {
        const isLast = index === section.data.length - 1;
        // First item gets top radius, last gets bottom radius — wrap in card
        const isFirst = index === 0;

        return (
          <View
            style={[
              {
                marginHorizontal: 20,
                backgroundColor: colors.card,
                borderLeftWidth: 1,
                borderRightWidth: 1,
                borderColor: colors.border,
              },
              isFirst && {
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                borderTopWidth: 1,
              },
              isLast && {
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
                borderBottomWidth: 1,
              },
            ]}
          >
            <ItemRow
              item={item}
              isLast={isLast}
              notificationsEnabled={notificationsEnabled}
              setNotificationsEnabled={setNotificationsEnabled}
              themeLabel={themeModeLabel[themeMode]}
              colors={colors}
            />
          </View>
        );
      }}
    />
  );
}
