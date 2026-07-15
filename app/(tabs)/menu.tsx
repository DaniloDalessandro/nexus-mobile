import { View, Text, ScrollView, Pressable, TouchableOpacity, Switch } from 'react-native';
import { router } from 'expo-router';
import { useState, ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Pencil, LogOut, Bell, Lock, ChevronRight, Palette, Shield } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useThemeStore, ThemeMode } from '@/store/themeStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProfileSkeleton } from '@/components/ui/Skeletons';
import { logout } from '@/api/auth';
import { getApiHost } from '@/api/client';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeColors } from '@/constants/colors';

const GRAD_DEEP = ['hsl(252, 72%, 30%)', 'hsl(272, 68%, 40%)', 'hsl(300, 74%, 48%)', 'hsl(322, 82%, 56%)'] as const;

function MenuItem({
  icon,
  title,
  description,
  right,
  onPress,
  hasBorder,
  colors,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  right: ReactNode;
  onPress?: () => void;
  hasBorder?: boolean;
  colors: ThemeColors;
}) {
  const content = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 15,
        paddingHorizontal: 16,
        borderBottomWidth: hasBorder ? 1 : 0,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.muted,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>{title}</Text>
        {description ? (
          <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>{description}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({ backgroundColor: pressed ? colors.muted : 'transparent' })}
      >
        {content}
      </Pressable>
    );
  }
  return content;
}

function SectionLabel({ title, colors }: { title: string; colors: ThemeColors }) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: '700',
        color: colors.mutedForeground,
        letterSpacing: 1,
        textTransform: 'uppercase',
        paddingHorizontal: 20,
        marginBottom: 8,
        marginTop: 20,
      }}
    >
      {title}
    </Text>
  );
}

export default function MenuScreen() {
  const { user, profile, isAdmin, isCreator } = useAuth();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { mode: themeMode, setMode: setThemeMode } = useThemeStore();

  const themeModeLabel: Record<ThemeMode, string> = {
    light: 'Claro',
    dark: 'Escuro',
    system: 'Sistema',
  };

  const cycleTheme = () => {
    const next: Record<ThemeMode, ThemeMode> = { light: 'dark', dark: 'system', system: 'light' };
    setThemeMode(next[themeMode]);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const avatarUrl = profile?.avatar_url
    ? profile.avatar_url.startsWith('http')
      ? profile.avatar_url
      : `${getApiHost()}${profile.avatar_url}`
    : null;

  if (!profile) return <ProfileSkeleton />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: 72,
          paddingHorizontal: 20,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '800', color: 'white', letterSpacing: -0.2 }}>
          Menu
        </Text>
      </LinearGradient>

      {/* Avatar card overlapping header */}
      <View style={{ paddingHorizontal: 20, marginTop: -52, gap: 8 }}>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 20,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 6,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            alignItems: 'center',
            gap: 14,
          }}
        >
          <Avatar url={avatarUrl} name={profile?.full_name} size={84} />
          <View style={{ alignItems: 'center', gap: 3 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: colors.foreground }}>
              {profile?.full_name || '—'}
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{user?.email || '—'}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
            {isAdmin && <Badge variant="default">Admin</Badge>}
            {isCreator && !isAdmin && <Badge variant="secondary">Criador</Badge>}
            <Badge variant="outline">Participante</Badge>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/perfil/editar')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Editar perfil"
            style={{
              width: '100%',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              backgroundColor: colors.primary,
              borderRadius: 12,
              paddingVertical: 12,
            }}
          >
            <Pencil size={15} color="white" />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>Editar perfil</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Minha Conta */}
      <SectionLabel title="Minha Conta" colors={colors} />
      <View
        style={{
          marginHorizontal: 20,
          backgroundColor: colors.card,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        }}
      >
        <MenuItem
          icon={<Lock size={20} color={colors.mutedForeground} />}
          title="Trocar senha"
          description="Alterar senha da conta"
          right={<ChevronRight size={20} color={colors.mutedForeground} />}
          onPress={() => router.push('/(tabs)/perfil/trocar-senha')}
          hasBorder
          colors={colors}
        />
        <MenuItem
          icon={<Shield size={20} color={colors.mutedForeground} />}
          title="Privacidade e Segurança"
          description="Configurações de acesso"
          right={<ChevronRight size={20} color={colors.mutedForeground} />}
          colors={colors}
        />
      </View>

      {/* Preferências */}
      <SectionLabel title="Preferências" colors={colors} />
      <View
        style={{
          marginHorizontal: 20,
          backgroundColor: colors.card,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        }}
      >
        <MenuItem
          icon={<Bell size={20} color={colors.mutedForeground} />}
          title="Notificações"
          description="Avisos de novos simulados"
          right={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.muted, true: colors.primary }}
              thumbColor="white"
            />
          }
          hasBorder
          colors={colors}
        />
        <MenuItem
          icon={<Palette size={20} color={colors.mutedForeground} />}
          title="Tema"
          description={themeModeLabel[themeMode]}
          right={<ChevronRight size={20} color={colors.mutedForeground} />}
          onPress={cycleTheme}
          colors={colors}
        />
      </View>

      {/* Logout */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            borderRadius: 14,
            paddingVertical: 15,
            borderWidth: 1.5,
            borderColor: `${colors.destructive}40`,
            backgroundColor: `${colors.destructive}12`,
          }}
        >
          <LogOut size={18} color={colors.destructive} />
          <Text style={{ color: colors.destructive, fontWeight: '700', fontSize: 15 }}>
            Sair da conta
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
