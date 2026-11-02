import { Stack, router } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FlashMessage from 'react-native-flash-message';
import { useEffect, useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';

import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useSubscription } from '@/hooks/useSubscription';
import { configureRevenueCat, reconcileSubscription } from '@/services/subscription';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { PaperProvider, Portal } from 'react-native-paper';
import { PaperLightTheme, PaperDarkTheme } from '@/constants/paperTheme';
import '../global.css';

// Mapeia deep links do scheme nexusai:// para rotas internas
function handleDeepLink(url: string) {
  try {
    const parsed = Linking.parse(url);
    const { hostname, path, queryParams } = parsed;

    // nexusai://simulados/{id}
    if (hostname === 'simulados' && path) {
      const id = path.replace(/^\//, '').replace(/\/$/, '');
      if (id && /^[a-f0-9-]{20,}$/i.test(id)) {
        router.push(`/simulados/${id}/informacoes` as any);
      }
      return;
    }

    // nexusai://reset-password?token=xxx
    if (hostname === 'reset-password') {
      const token = queryParams?.token;
      if (token && typeof token === 'string' && token.length > 0 && token.length < 512) {
        router.push(`/(auth)/reset-password?token=${encodeURIComponent(token)}` as any);
      }
      return;
    }

    // nexusai://convites?code=xxx
    if (hostname === 'convites') {
      router.push('/convites' as any);
      return;
    }

    // nexusai://ranking/{id}
    if (hostname === 'ranking' && path) {
      const id = path.replace(/^\//, '').replace(/\/$/, '');
      if (id && /^[a-f0-9-]{20,}$/i.test(id)) {
        router.push(`/simulados/${id}/ranking` as any);
      }
      return;
    }
  } catch {
    // URL inválida — ignorar silenciosamente
  }
}

function AppProviders({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  useSubscription();

  // Push notifications (só ativa após login)
  usePushNotifications();

  // Inicializa RevenueCat quando o usuário estiver logado e, se a loja disser que ele
  // é assinante mas o backend não, sincroniza (conserta compras feitas antes da verificação).
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      try {
        await configureRevenueCat(String(user.id));
        const hasSub = useAuthStore.getState().hasActiveSubscription;
        if (!cancelled && (await reconcileSubscription(hasSub))) {
          await useAuthStore.getState().loadMe();
        }
      } catch {
        // RevenueCat indisponível (ex.: emulador sem Play Store) — segue sem assinatura da loja
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // trialExpiredNoPlan sempre false — plano gratuito é permanente, sem redirecionamento forçado

  // Deep links — link inicial (app estava fechada)
  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });
  }, []);

  // Deep links — app estava em background/foreground
  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
    return () => subscription.remove();
  }, []);

  return <>{children}</>;
}

export default function RootLayout() {
  const { loadMe } = useAuthStore();
  const { isDark } = useColorScheme();

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error: any) => {
              if (error?.status === 401) return false;
              return failureCount < 2;
            },
          },
        },
      }),
    [],
  );

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  return (
    <GestureHandlerRootView className="flex-1">
      <PaperProvider theme={isDark ? PaperDarkTheme : PaperLightTheme}>
        <Portal.Host>
          <SafeAreaProvider>
            <QueryClientProvider client={queryClient}>
              <BottomSheetModalProvider>
                <ErrorBoundary>
                  <AppProviders>
                    <Stack screenOptions={{ headerShown: false }}>
                      <Stack.Screen name="index" />
                      <Stack.Screen name="(auth)" />
                      <Stack.Screen name="(tabs)" />
                      <Stack.Screen name="criar-ia" />
                      <Stack.Screen name="convites" />
                      <Stack.Screen name="ajuda" />
                      <Stack.Screen name="editar-perfil" />
                      <Stack.Screen name="trocar-senha" />
                      <Stack.Screen name="quiz-ao-vivo" />
                      <Stack.Screen name="paywall" options={{ gestureEnabled: false }} />
                    </Stack>
                    <FlashMessage position="top" />
                  </AppProviders>
                </ErrorBoundary>
              </BottomSheetModalProvider>
              <StatusBar style={isDark ? 'light' : 'dark'} />
            </QueryClientProvider>
          </SafeAreaProvider>
        </Portal.Host>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
