import { apiRequest } from './client';
import { ParticipationStart, GabaritoResponse, FinishResponse } from '@/types/participation';
import {
  USE_MOCKS,
  mockAsync,
  fakeParticipationStart,
  fakeFinishResponse,
  fakeGabarito,
} from '@/mocks/fixtures';

export const ParticipationAPI = {
  start: (quizId: string) =>
    USE_MOCKS
      ? mockAsync(fakeParticipationStart)
      : apiRequest<ParticipationStart>(`/simulados/${quizId}/participate/`, { method: 'POST' }),
  answer: (quizId: string, participationId: string, questionId: string, optionId: string | null) =>
    USE_MOCKS
      ? mockAsync({ is_correct: true, points: 1 })
      : apiRequest<{ is_correct: boolean; points: number }>(
          `/simulados/${quizId}/participate/${participationId}/answer/`,
          {
            method: 'POST',
            body: JSON.stringify(
              optionId
                ? { question_id: questionId, option_id: optionId }
                : { question_id: questionId },
            ),
          },
        ),
  finish: (quizId: string, participationId: string) =>
    USE_MOCKS
      ? mockAsync(fakeFinishResponse)
      : apiRequest<FinishResponse>(`/simulados/${quizId}/participate/${participationId}/finish/`, {
          method: 'POST',
        }),
  gabarito: (quizId: string, participationId: string) =>
    USE_MOCKS
      ? mockAsync(fakeGabarito)
      : apiRequest<GabaritoResponse>(
          `/simulados/${quizId}/participate/${participationId}/gabarito/`,
        ),
  myPerformance: (quizId: string) =>
    USE_MOCKS
      ? mockAsync({
          percentage: 76,
          correct_count: 38,
          wrong_count: 10,
          unanswered_count: 2,
          best_percentage: 76,
          attempts: 1,
        })
      : apiRequest<any>(`/simulados/${quizId}/meu-desempenho/`),
  feedback: (quizId: string, message: string, history?: { role: string; content: string }[]) =>
    USE_MOCKS
      ? mockAsync({
          response:
            'Otima pergunta! Com base no seu desempenho, recomendo revisar os topicos de Direito Administrativo, especialmente atos administrativos e licitacoes. Voce acertou 76% das questoes, o que e um bom resultado, mas ha espaco para melhoria nessas areas.',
        })
      : apiRequest<{ response: string }>(`/simulados/${quizId}/feedback/`, {
          method: 'POST',
          body: JSON.stringify({ message, ...(history ? { history } : {}) }),
        }),
};
