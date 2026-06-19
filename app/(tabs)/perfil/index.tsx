import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import {
  Pencil,
  Settings,
  LogOut,
  Shield,
  Award,
  Briefcase,
  Languages,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  User,
  CheckCircle,
  XCircle,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProfileSkeleton } from '@/components/ui/Skeletons';
import { logout } from '@/api/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function PerfilScreen() {
  const { user, profile, roles, isAdmin, isCreator } = useAuth();
  const { colors, isDark } = useColorScheme();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const InfoRow = ({
    icon: Icon,
    label,
    value,
    color,
  }: {
    icon: React.ElementType;
    label: string;
    value?: string | null;
    color?: string;
  }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: color ? `${color}18` : `${colors.primary}18`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={16} color={color ?? colors.primary} />
      </View>
      <Text style={{ fontSize: 14, color: colors.mutedForeground, flex: 1 }}>{label}</Text>
      <Text style={{ fontSize: 14, color: colors.foreground, fontWeight: '500' }}>
        {value || '—'}
      </Text>
    </View>
  );

  const BoolRow = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ElementType;
    label: string;
    value: boolean;
  }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: `${colors.mutedForeground}12`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={16} color={colors.mutedForeground} />
      </View>
      <Text style={{ fontSize: 14, color: colors.mutedForeground, flex: 1 }}>{label}</Text>
      {value ? (
        <CheckCircle size={18} color={colors.success} />
      ) : (
        <XCircle size={18} color={colors.mutedForeground} />
      )}
    </View>
  );

  const ActionCard = ({
    icon: Icon,
    label,
    sublabel,
    onPress,
    color,
  }: {
    icon: React.ElementType;
    label: string;
    sublabel?: string;
    onPress: () => void;
    color?: string;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: colors.card,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        opacity: pressed ? 0.8 : 1,
      })}
      accessibilityRole="button"
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: color ? `${color}18` : `${colors.primary}18`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={22} color={color ?? colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: color ?? colors.foreground }}>
          {label}
        </Text>
        {sublabel && (
          <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
            {sublabel}
          </Text>
        )}
      </View>
      <ChevronRight size={18} color={colors.mutedForeground} />
    </Pressable>
  );

  const location =
    profile?.city || profile?.state
      ? [profile.city, profile.state].filter(Boolean).join(', ')
      : null;

  if (!profile) {
    return <ProfileSkeleton />;
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header banner */}
      <View
        style={{
          backgroundColor: '#4338ca',
          paddingTop: insets.top + 16,
          paddingBottom: 56,
          paddingHorizontal: 24,
          alignItems: 'center',
        }}
      >
        <Text
          style={{ fontSize: 18, fontWeight: '700', color: 'white', marginBottom: 4 }}
        >
          Meu Perfil
        </Text>
      </View>

      {/* Avatar + info card */}
      <View style={{ paddingHorizontal: 20, marginTop: -44 }}>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 8,
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Avatar url={profile?.avatar_url} name={profile?.full_name} size={88} />
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text
              style={{ fontSize: 20, fontWeight: '700', color: colors.foreground }}
            >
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

          {/* Action buttons */}
          <View
            style={{ flexDirection: 'row', gap: 10, marginTop: 4, width: '100%' }}
          >
            <Pressable
              onPress={() => router.push('/(tabs)/perfil/editar')}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                backgroundColor: '#4338ca',
                borderRadius: 10,
                paddingVertical: 13,
                opacity: pressed ? 0.85 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil"
            >
              <Pencil size={15} color="white" />
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 14 }}>Editar</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/perfil/configuracoes')}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                backgroundColor: colors.secondary,
                borderRadius: 10,
                paddingVertical: 13,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Configurações"
            >
              <Settings size={15} color={colors.foreground} />
              <Text
                style={{ color: colors.foreground, fontWeight: '600', fontSize: 14 }}
              >
                Ajustes
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Dados pessoais */}
      <View style={{ paddingHorizontal: 20, marginTop: 20, gap: 4 }}>
        <Text
          style={{
            fontSize: 12,
            fontWeight: '700',
            color: colors.mutedForeground,
            letterSpacing: 1,
            textTransform: 'uppercase',
            marginBottom: 6,
            marginLeft: 4,
          }}
        >
          Dados Pessoais
        </Text>
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <InfoRow icon={Mail} label="E-mail" value={user?.email} />
          <InfoRow icon={Phone} label="Telefone" value={profile?.phone} />
          <InfoRow icon={MapPin} label="Localização" value={location} />
          <InfoRow
            icon={Award}
            label="Escolaridade"
            value={profile?.education_level_display || profile?.education_level}
          />
          <InfoRow
            icon={User}
            label="Raça/Cor"
            value={profile?.raca_cor_display || profile?.raca_cor}
          />
          <BoolRow icon={Shield} label="Mesário" value={profile?.is_mesario ?? false} />
          <BoolRow icon={Shield} label="Jurado" value={profile?.is_jurado ?? false} />
          <BoolRow icon={Shield} label="Militar" value={profile?.is_military ?? false} />
          <View style={{ borderBottomWidth: 0 }}>
            <BoolRow icon={Shield} label="PCD" value={profile?.pcd ?? false} />
          </View>
        </View>
      </View>

      {/* Quick actions */}
      <View style={{ paddingHorizontal: 20, marginTop: 20, gap: 4 }}>
        <Text
          style={{
            fontSize: 12,
            fontWeight: '700',
            color: colors.mutedForeground,
            letterSpacing: 1,
            textTransform: 'uppercase',
            marginBottom: 6,
            marginLeft: 4,
          }}
        >
          Formação & Competências
        </Text>
        <ActionCard
          icon={Briefcase}
          label="Formações Acadêmicas"
          sublabel="Graduações, pós-graduações e mais"
          onPress={() => router.push('/(tabs)/perfil/editar')}
        />
        <View style={{ marginTop: 8 }}>
          <ActionCard
            icon={Languages}
            label="Idiomas"
            sublabel="Línguas que você fala"
            onPress={() => router.push('/(tabs)/perfil/editar')}
          />
        </View>
      </View>

      {/* Logout */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            backgroundColor: `${colors.destructive}15`,
            borderRadius: 14,
            paddingVertical: 15,
            borderWidth: 1,
            borderColor: `${colors.destructive}30`,
            opacity: pressed ? 0.8 : 1,
          })}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
        >
          <LogOut size={18} color={colors.destructive} />
          <Text
            style={{ color: colors.destructive, fontWeight: '700', fontSize: 15 }}
          >
            Sair da conta
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
