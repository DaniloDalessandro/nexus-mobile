import { apiRequest } from './client';
import { MyQuiz, QuizCreatePayload, QuizPatchPayload, QuizStats, RankingResponse, QuizInvite } from '@/types/quiz';

export const SimuladosAPI = {
  list: () => apiRequest<MyQuiz[]>('/simulados/'),
  meus: () => apiRequest<MyQuiz[]>('/simulados/meus/'),
  disponiveis: (params?: { q?: string; page?: number; nature?: string; discipline?: string }) => {
    const qs = new URLSearchParams({ status: 'published', visibility: 'public' } as any);
    if (params?.q) qs.set('q', params.q);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.nature) qs.set('nature', params.nature);
    if (params?.discipline) qs.set('discipline', params.discipline);
    return apiRequest<MyQuiz[] | { results: MyQuiz[]; count: number }>(
      `/simulados/?${qs.toString()}`,
    );
  },
  detail: (id: string) => apiRequest<MyQuiz>(`/simulados/${id}/`),
  stats: () => apiRequest<QuizStats>('/simulados/stats/'),
  create: (data: QuizCreatePayload) =>
    apiRequest<MyQuiz>('/simulados/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<QuizPatchPayload>) =>
    apiRequest<MyQuiz>(`/simulados/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest<void>(`/simulados/${id}/`, { method: 'DELETE' }),
  incorporate: (id: string) =>
    apiRequest<void>(`/simulados/${id}/incorporar/`, { method: 'POST' }),
  removeIncorporated: (id: string) =>
    apiRequest<void>(`/simulados/${id}/remover-incorporado/`, { method: 'DELETE' }),
  ranking: (id: string) => apiRequest<RankingResponse>(`/simulados/${id}/ranking/`),
  og: (id: string) =>
    apiRequest<{
      title: string;
      description: string;
      question_count: number;
      nature_name: string | null;
      banca_name: string | null;
      banca_sigla: string | null;
      cargo: string;
    }>(`/simulados/${id}/og/`),
  validate: (data: Partial<QuizCreatePayload>) =>
    apiRequest<{ valid: boolean; disciplines: { discipline_id: string; discipline: string; available: number; required: number; ok: boolean }[] }>(
      '/simulados/validate/',
      { method: 'POST', body: JSON.stringify(data) },
    ),
  invites: (id: string) => apiRequest<QuizInvite[]>(`/simulados/${id}/invites/`),
  sendInvite: (id: string, email: string) =>
    apiRequest<QuizInvite>(`/simulados/${id}/invites/`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  revokeInvite: (id: string, inviteId: string) =>
    apiRequest<void>(`/simulados/${id}/invites/${inviteId}/`, { method: 'DELETE' }),
  respondInvite: (id: string, inviteId: string, action: 'accept' | 'decline') =>
    apiRequest<QuizInvite>(`/simulados/${id}/invites/${inviteId}/respond/`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),
  myInvites: () => apiRequest<QuizInvite[]>('/simulados/my-invites/'),
  mySentInvites: () => apiRequest<QuizInvite[]>('/simulados/my-sent-invites/'),
};
