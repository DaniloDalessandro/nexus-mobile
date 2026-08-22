import { Tabs, Redirect } from 'expo-router';
import { Home, BookOpen, Mail, Zap, Menu } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';

import { View, ActivityIndicator } from 'react-native';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { TabBar } from '@/components/layout/TabBar';

export default function TabsLayout() {
  const { user, isLoading } = useAuthStore();
  const { colors } = useColorScheme();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <ErrorBoundary>
      <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Início',
            tabBarLabel: 'Início',
            tabBarIcon: ({ color, size, focused }) => (
              <Home color={color} size={22} strokeWidth={focused ? 2.3 : 2} />
            ),
          }}
        />
        <Tabs.Screen
          name="disponiveis"
          options={{
            title: 'Convites',
            tabBarLabel: 'Convites',
            tabBarIcon: ({ color, size }) => <Mail color={color} size={22} strokeWidth={2} />,
          }}
        />
        <Tabs.Screen
          name="simulados"
          options={{
            title: 'Simulados',
            tabBarLabel: 'Simulados',
            tabBarIcon: ({ color, size }) => <BookOpen color={color} size={22} strokeWidth={2} />,
          }}
        />
        <Tabs.Screen
          name="quizes"
          options={{
            title: 'Quizes',
            tabBarLabel: 'Quizes',
            tabBarIcon: ({ color, focused }) => (
              <Zap color={color} size={22} strokeWidth={focused ? 2.3 : 2} />
            ),
          }}
        />
        <Tabs.Screen name="planos" options={{ href: null }} />
        <Tabs.Screen
          name="menu"
          options={{
            title: 'Menu',
            tabBarLabel: 'Menu',
            tabBarIcon: ({ color, focused }) => (
              <Menu color={color} size={22} strokeWidth={focused ? 2.3 : 2} />
            ),
          }}
        />
        <Tabs.Screen name="plano-estudos" options={{ href: null }} />
        <Tabs.Screen name="notificacoes" options={{ href: null }} />
        <Tabs.Screen name="perfil" options={{ href: null }} />
      </Tabs>
    </ErrorBoundary>
  );
}
