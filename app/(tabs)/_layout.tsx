import { Tabs, Redirect } from 'expo-router';
import { Home, BookOpen, Mail, Bell, User, Brain } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useNotifications } from '@/hooks/useNotifications';
import { View, ActivityIndicator } from 'react-native';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { TabBar } from '@/components/layout/TabBar';

export default function TabsLayout() {
  const { user, isLoading } = useAuthStore();
  const { colors } = useColorScheme();
  const { unreadCount } = useNotifications();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <ErrorBoundary>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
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
          name="planos"
          options={{
            title: 'Planos',
            tabBarLabel: 'Planos',
            tabBarIcon: ({ color, focused }) => <Brain color={color} size={22} strokeWidth={focused ? 2.3 : 2} />,
          }}
        />
        <Tabs.Screen
          name="notificacoes"
          options={{ href: null }}
        />
        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Perfil',
            tabBarLabel: 'Perfil',
            tabBarIcon: ({ color, size }) => <User color={color} size={22} strokeWidth={2} />,
          }}
        />
      </Tabs>
    </ErrorBoundary>
  );
}