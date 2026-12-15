import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import ParticiparScreen from '../../app/(tabs)/simulados/[id]/participar';
import { ApiError } from '@/api/client';
import { ParticipationAPI } from '@/api/participation';
import { SimuladosAPI } from '@/api/simulados';
import { useAuthStore } from '@/store/authStore';

jest.mock('expo-image', () => ({ Image: 'ExpoImage' }));
jest.mock('@/components/ui/Toast', () => ({ toastError: jest.fn(), toastSuccess: jest.fn() }));
jest.mock('@/api/participation', () => ({ ParticipationAPI: { start: jest.fn() } }));
jest.mock('@/api/simulados', () => ({ SimuladosAPI: { detail: jest.fn() } }));

const start = jest.mocked(ParticipationAPI.start);

function openExam() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ParticiparScreen />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  useAuthStore.setState({ canAccessSimulados: null });
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: 'quiz-1' });
  jest.mocked(SimuladosAPI.detail).mockResolvedValue(null as never);
});

afterEach(() => {
  useAuthStore.setState({ canAccessSimulados: null });
});

it('bloqueia a tentativa de uma conta gratuita mesmo quando acessada pelo link direto', async () => {
  useAuthStore.setState({ canAccessSimulados: false });
  const exam = await openExam();

  expect(await exam.findByText(/seu plano gratuito não inclui acesso a simulados/i)).toBeTruthy();
  expect(start).not.toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();
});

it.each([true, false])(
  'permite a tentativa autorizada pela API com assinatura ativa = %s',
  async (hasActiveSubscription) => {
    useAuthStore.setState({ canAccessSimulados: true, hasActiveSubscription });
    start.mockResolvedValue({
      participation_id: 'tentativa-1',
      attempt_number: 1,
      questions: [
        {
          id: 'q1',
          text: 'Questão de teste',
          image: null,
          type: 'multiple_choice',
          points: 1,
          order_index: 1,
          options: [{ id: 'op1', order_index: 1, text: 'Alternativa' }],
          banca_name: null,
          banca_sigla: null,
        },
      ],
    });

    const exam = await openExam();

    await waitFor(() => expect(start).toHaveBeenCalledWith('quiz-1'));
    expect(await exam.findByText('Questão de teste')).toBeTruthy();
    expect(start).toHaveBeenCalledTimes(1);
  },
);

it.each([
  'Limite de tentativas atingido.',
  'Este quiz foi encerrado.',
  'Acesso restrito. Você precisa aceitar um convite para participar deste quiz.',
])('exibe a mensagem do servidor sem abrir a tela de planos (%s)', async (message) => {
  start.mockRejectedValue(new ApiError(403, message));

  const exam = await openExam();

  expect(await exam.findByText(message)).toBeTruthy();
  expect(exam.getByText('Voltar')).toBeTruthy();
  expect(router.push).not.toHaveBeenCalled();
});
