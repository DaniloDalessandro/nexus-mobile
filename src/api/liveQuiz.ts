import { apiRequest } from './client';
import {
  LiveQuizCard,
  LiveQuizDetail,
  LiveQuizCreatePayload,
  LiveQuizRankingResponse,
  UserSearchResult,
} from '@/types/liveQuiz';

export const LiveQuizAPI = {
  list: () => apiRequest<LiveQuizCard[]>('/live-quiz/'),

  create: (data: LiveQuizCreatePayload) =>
    apiRequest<LiveQuizDetail>('/live-quiz/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  detail: (id: string) => apiRequest<LiveQuizDetail>(`/live-quiz/${id}/`),

  update: (id: string, data: Partial<LiveQuizCreatePayload>) =>
    apiRequest<LiveQuizDetail>(`/live-quiz/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) => apiRequest<void>(`/live-quiz/${id}/`, { method: 'DELETE' }),

  joinByCode: (code: string) =>
    apiRequest<LiveQuizDetail>('/live-quiz/join-by-code/', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  join: (id: string) => apiRequest<LiveQuizDetail>(`/live-quiz/${id}/join/`, { method: 'POST' }),

  start: (id: string) =>
    apiRequest<{ detail: string; status: string }>(`/live-quiz/${id}/start/`, {
      method: 'POST',
    }),

  answer: (id: string, optionId: string) =>
    apiRequest<{ is_correct: boolean; points: number }>(`/live-quiz/${id}/answer/`, {
      method: 'POST',
      body: JSON.stringify({ option_id: optionId }),
    }),

  nextQuestion: (id: string) =>
    apiRequest<{ detail: string; current_question_index?: number }>(`/live-quiz/${id}/next/`, {
      method: 'POST',
    }),

  closeQuestion: (id: string) =>
    apiRequest<{ detail: string }>(`/live-quiz/${id}/close-question/`, {
      method: 'POST',
    }),

  cancel: (id: string) =>
    apiRequest<{ detail: string }>(`/live-quiz/${id}/cancel/`, { method: 'POST' }),

  ranking: (id: string) => apiRequest<LiveQuizRankingResponse>(`/live-quiz/${id}/ranking/`),

  inviteUsers: (id: string, userIds: string[]) =>
    apiRequest<{ added: string[] }>(`/live-quiz/${id}/invite/`, {
      method: 'POST',
      body: JSON.stringify({ user_ids: userIds }),
    }),

  removeParticipant: (quizId: string, participantId: string, reason?: string) =>
    apiRequest<{ detail: string }>(`/live-quiz/${quizId}/participants/${participantId}/remove/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason ?? '' }),
    }),

  searchUsers: (search: string) =>
    apiRequest<UserSearchResult[]>(`/live-quiz/users/search/?search=${encodeURIComponent(search)}`),
};
