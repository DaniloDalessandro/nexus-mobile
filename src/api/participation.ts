import { apiRequest } from './client';
import { QuestionPlay } from '@/types/question';
import { Participation, GabaritoResponse, FinishResponse } from '@/types/participation';

export const ParticipationAPI = {
  start: (quizId: string) =>
    apiRequest<Participation>(`/simulados/${quizId}/participate/`, { method: 'POST' }),
  questions: (quizId: string, participationId: string) =>
    apiRequest<{ questions: QuestionPlay[] }>(
      `/simulados/${quizId}/participate/${participationId}/questions/`,
    ),
  answer: (quizId: string, participationId: string, questionId: string, optionId: string) =>
    apiRequest<void>(`/simulados/${quizId}/participate/${participationId}/answer/`, {
      method: 'POST',
      body: JSON.stringify({ question_id: questionId, option_id: optionId }),
    }),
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
  feedback: (quizId: string, message: string) =>
    apiRequest<{ reply: string }>(`/simulados/${quizId}/feedback/`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
};
