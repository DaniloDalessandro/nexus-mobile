import { View, Text, Pressable } from 'react-native';
import { Sun, Moon, Smartphone, Info, Trash2, Bell } from 'lucide-react-native';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useThemeStore, ThemeMode } from '@/store/themeStore';
import { useNotificationStore } from '@/store/notificationStore';
import Constants from 'expo-constants';
import { useState } from 'react';
import { toastSuccess } from '@/components/ui/Toast';

export default function ConfiguracoesScreen() {
  const { colors } = useColorScheme();
  const { mode, setMode } = useThemeStore();
  const { notifications, setNotifications } = useNotificationStore();
  const [pushEnabled, setPushEnabled] = useState(true);

  const themeOptions: { key: ThemeMode; label: string; icon: React.ElementType }[] = [
    { key: 'light', label: 'Claro', icon: Sun },
    { key: 'dark', label: 'Escuro', icon: Moon },
    { key: 'system', label: 'Sistema', icon: Smartphone },
  ];

  const clearCache = () => {
    setNotifications([]);
    toastSuccess('Cache limpo');
  };

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View className="flex-1 bg-background">
      <Header title="Configurações" />
      <View className="px-4 py-4 gap-4">
        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Tema</Text>
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setMode(opt.key)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                className="flex-row items-center justify-between py-2"
              >
                <View className="flex-row items-center gap-3">
                  <Icon size={18} color={active ? colors.primary : colors.mutedForeground} />
                  <Text className={active ? 'text-primary font-semibold' : 'text-foreground'}>
                    {opt.label}
                  </Text>
                </View>
                {active && <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary }} />}
              </Pressable>
            );
          })}
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Notificações</Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <Bell size={18} color={colors.mutedForeground} />
              <Text className="text-foreground">Push notifications</Text>
            </View>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} />
          </View>
        </Card>

        <Card className="gap-3">
          <Text className="text-base font-semibold text-foreground">Armazenamento</Text>
          <Button variant="outline" onPress={clearCache}>
            <View className="flex-row items-center gap-2">
              <Trash2 size={16} color={colors.primary} />
              <Text className="text-primary font-semibold">Limpar cache</Text>
            </View>
          </Button>
        </Card>

        <Card className="gap-2">
          <View className="flex-row items-center gap-2">
            <Info size={18} color={colors.mutedForeground} />
            <Text className="text-base font-semibold text-foreground">Sobre</Text>
          </View>
          <Separator />
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted-foreground">Versão</Text>
            <Text className="text-sm text-foreground font-medium">{version}</Text>
          </View>
        </Card>
      </View>
    </View>
  );
}
