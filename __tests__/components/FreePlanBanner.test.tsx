import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { FreePlanBanner } from '../../src/components/layout/FreePlanBanner';
import { useAuthStore } from '../../src/store/authStore';

// expo-secure-store: mock em memória global (jest.setup.js)

jest.mock('lucide-react-native', () => ({ Sparkles: () => null, X: () => null }));

const KEY = 'nexusia_free_plan_banner_dismissed';
const BANNER = 'free-plan-banner';

// Espera a leitura/gravação assíncrona do SecureStore e o re-render
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

const loginAs = async (id: string, hasActiveSubscription = false, canAccessSimulados?: boolean) => {
  await act(async () => {
    useAuthStore
      .getState()
      .setAuth({ id, email: `${id}@teste.com`, username: id }, null as never, [], {
        has_active_subscription: hasActiveSubscription,
        can_access_simulados: canAccessSimulados,
      } as never);
  });
};

// Simula o app reaberto / outra aba: o usuário continua logado, sem novo login (loadMe)
const reopenAppAs = async (id: string) => {
  await act(async () => {
    useAuthStore.setState({
      user: { id, email: `${id}@teste.com`, username: id },
      hasActiveSubscription: false,
    });
  });
};

const mount = async () => {
  const screen = await render(<FreePlanBanner />);
  await settle();
  return screen;
};

const closeBanner = async (screen: Awaited<ReturnType<typeof render>>) => {
  await fireEvent.press(screen.getByLabelText('Fechar aviso'));
  await settle();
};

describe('FreePlanBanner — aparece uma vez por login', () => {
  beforeEach(async () => {
    await act(async () => {
      await useAuthStore.getState().clearAuth();
    });
    await settle();
  });

  afterEach(async () => {
    await cleanup();
    await settle();
  });

  it('mostra o aviso para usuário do plano gratuito após o login', async () => {
    await loginAs('u1');
    const screen = await mount();
    expect(screen.getByTestId(BANNER)).toBeTruthy();
    expect(screen.getByText(/plano gratuito/i)).toBeTruthy();
  });

  it('não mostra para quem tem assinatura ativa', async () => {
    await loginAs('u1', true);
    const screen = await mount();
    expect(screen.queryByTestId(BANNER)).toBeNull();
  });

  it('não mostra para quem tem acesso a simulados mesmo sem assinatura', async () => {
    await loginAs('u1', false, true);
    const screen = await mount();
    expect(screen.queryByTestId(BANNER)).toBeNull();
  });

  it('depois de fechado não volta ao trocar de aba nem ao reabrir o app', async () => {
    await loginAs('u1');
    const first = await mount();
    await closeBanner(first);
    expect(first.queryByTestId(BANNER)).toBeNull();
    expect(await SecureStore.getItemAsync(KEY)).toBe('u1');
    await cleanup(); // troca de aba / fecha o app

    await reopenAppAs('u1');
    const second = await mount();
    expect(second.queryByTestId(BANNER)).toBeNull();
  });

  it('volta a aparecer depois de sair e entrar de novo', async () => {
    await loginAs('u1');
    const first = await mount();
    await closeBanner(first);
    await cleanup(); // troca de aba / fecha o app

    await act(async () => {
      await useAuthStore.getState().clearAuth(); // logout
    });
    expect(await SecureStore.getItemAsync(KEY)).toBeNull();

    await loginAs('u1');
    const second = await mount();
    expect(second.getByTestId(BANNER)).toBeTruthy();
  });

  it('novo login limpa a marcação mesmo sem logout explícito', async () => {
    await loginAs('u1');
    const first = await mount();
    await closeBanner(first);
    await cleanup(); // troca de aba / fecha o app

    await loginAs('u1'); // ex.: sessão expirou e o usuário entrou de novo
    const second = await mount();
    expect(second.getByTestId(BANNER)).toBeTruthy();
  });

  it('o fechamento de um usuário não esconde o aviso de outro', async () => {
    await loginAs('u1');
    const first = await mount();
    await closeBanner(first);
    await cleanup(); // troca de aba / fecha o app

    await reopenAppAs('u2');
    const second = await mount();
    expect(second.getByTestId(BANNER)).toBeTruthy();
  });

  it('tocar no aviso abre a tela de planos', async () => {
    await loginAs('u1');
    const screen = await mount();
    await fireEvent.press(screen.getByTestId('free-plan-banner-link'));
    expect(router.push).toHaveBeenCalledWith('/paywall');
  });
});
