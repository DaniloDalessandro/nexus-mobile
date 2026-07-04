import { apiRequest } from './client';
import { ParticipationStart, GabaritoResponse, FinishResponse } from '@/types/participation';

export const ParticipationAPI = {
  start: (quizId: string) =>
    apiRequest<ParticipationStart>(`/simulados/${quizId}/participate/`, { method: 'POST' }),
  answer: (quizId: string, participationId: string, questionId: string, optionId: string | null) =>
    apiRequest<{ is_correct: boolean; points: number }>(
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
    apiRequest<FinishResponse>(
      `/simulados/${quizId}/participate/${participationId}/finish/`,
      { method: 'POST' },
    ),
  gabarito: (quizId: string, participationId: string) =>
    apiRequest<GabaritoResponse>(
      `/simulados/${quizId}/participate/${participationId}/gabarito/`,
    ),
  myPerformance: (quizId: string) =>
    apiRequest<any>(`/simulados/${quizId}/meu-desempenho/`),
  feedback: (quizId: string, message: string, history?: { role: string; content: string }[]) =>
    apiRequest<{ response: string }>(`/simulados/${quizId}/feedback/`, {
      method: 'POST',
      body: JSON.stringify({ message, ...(history ? { history } : {}) }),
    }),
};
