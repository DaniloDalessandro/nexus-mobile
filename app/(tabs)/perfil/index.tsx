import { View, Text, ScrollView, Pressable, TouchableOpacity, Switch } from 'react-native';
import { router } from 'expo-router';
import { useState, ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Pencil, LogOut, Bell, Lock, ChevronRight, Palette, Trash2 } from 'lucide-react-native';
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
import { DeleteAccountSheet } from '@/components/profile/DeleteAccountSheet';

const GRAD_DEEP = [
  'hsl(252, 72%, 30%)',
  'hsl(272, 68%, 40%)',
  'hsl(300, 74%, 48%)',
  'hsl(322, 82%, 56%)',
] as const;

/* ─── SettingsItem ─────────────────────────────────────────────────────────── */
function SettingsItem({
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
  description: string;
  right: ReactNode;
  onPress?: () => void;
  hasBorder?: boolean;
  colors: ThemeColors;
}) {
  const base = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: hasBorder ? 1 : 0,
    borderBottomColor: colors.border,
    backgroundColor: 'transparent' as const,
  };

  const iconBox = {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  const rowContent = (
    <View style={base}>
      <View style={iconBox}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>{title}</Text>
        <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>
          {description}
        </Text>
      </View>
      {right}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => ({ backgroundColor: pressed ? colors.muted : 'transparent' })}
      >
        {rowContent}
      </Pressable>
    );
  }

  return rowContent;
}
/* ─────────────────────────────────────────────────────────────────────────── */

export default function PerfilScreen() {
  const { user, profile, isAdmin, isCreator } = useAuth();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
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
          Meu Perfil
        </Text>
      </LinearGradient>

      {/* Avatar card */}
      <View style={{ paddingHorizontal: 20, marginTop: -52, gap: 16 }}>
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

          {/* Editar perfil */}
          <TouchableOpacity
            onPress={() => router.push('/editar-perfil')}
            activeOpacity={0.8}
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
            accessibilityRole="button"
            accessibilityLabel="Editar perfil"
          >
            <Pencil size={15} color="white" />
            <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>Editar perfil</Text>
          </TouchableOpacity>
        </View>

        {/* Opções */}
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            overflow: 'hidden',
          }}
        >
          <SettingsItem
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
          <SettingsItem
            icon={<Lock size={20} color={colors.mutedForeground} />}
            title="Trocar senha"
            description="Alterar senha da conta"
            right={<ChevronRight size={20} color={colors.mutedForeground} />}
            onPress={() => router.push('/trocar-senha')}
            hasBorder
            colors={colors}
          />
          <SettingsItem
            icon={<Palette size={20} color={colors.mutedForeground} />}
            title="Tema"
            description={themeModeLabel[themeMode]}
            right={<ChevronRight size={20} color={colors.mutedForeground} />}
            onPress={cycleTheme}
            colors={colors}
          />
        </View>

        {/* Sair */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.8}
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
            marginTop: 4,
          }}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
        >
          <LogOut size={18} color={colors.destructive} />
          <Text style={{ color: colors.destructive, fontWeight: '700', fontSize: 15 }}>
            Sair da conta
          </Text>
        </TouchableOpacity>

        {/* ── Zona de perigo ───────────────────────────────────────────── */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: 20,
            gap: 8,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: colors.mutedForeground,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            Zona de perigo
          </Text>
          <TouchableOpacity
            onPress={() => setShowDeleteSheet(true)}
            activeOpacity={0.8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              borderRadius: 14,
              paddingVertical: 15,
              paddingHorizontal: 16,
              borderWidth: 1.5,
              borderColor: `${colors.destructive}30`,
              backgroundColor: `${colors.destructive}08`,
            }}
            accessibilityRole="button"
            accessibilityLabel="Excluir minha conta"
          >
            <Trash2 size={18} color={colors.destructive} />
            <Text style={{ color: colors.destructive, fontWeight: '600', fontSize: 15 }}>
              Excluir minha conta
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <DeleteAccountSheet visible={showDeleteSheet} onClose={() => setShowDeleteSheet(false)} />
    </ScrollView>
  );
}
