import { apiRequest } from './client';
import { MyQuiz, QuizCreatePayload, QuizPatchPayload, QuizStats, RankingEntry, QuizInvite } from '@/types/quiz';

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
  ranking: (id: string) => apiRequest<RankingEntry[]>(`/simulados/${id}/ranking/`),
  og: (id: string) => apiRequest<{ title: string; description: string; image: string | null }>(`/simulados/${id}/og/`),
  validate: (data: Partial<QuizCreatePayload>) =>
    apiRequest<{ valid: boolean; availability: { discipline_id: string; available: number; requested: number }[] }>(
      '/simulados/validate/',
      { method: 'POST', body: JSON.stringify(data) },
    ),
  invites: (id: string) => apiRequest<QuizInvite[]>(`/simulados/${id}/invites/`),
  sendInvite: (id: string, emails: string[]) =>
    apiRequest<QuizInvite>(`/simulados/${id}/invites/`, {
      method: 'POST',
      body: JSON.stringify({ emails }),
    }),
  revokeInvite: (id: string, inviteId: string) =>
    apiRequest<void>(`/simulados/${id}/invites/${inviteId}/`, { method: 'DELETE' }),
  respondInvite: (id: string, inviteId: string, action: 'accept' | 'decline') =>
    apiRequest<void>(`/simulados/${id}/invites/${inviteId}/respond/`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),
  myInvites: () => apiRequest<QuizInvite[]>('/simulados/my-invites/'),
  mySentInvites: () => apiRequest<QuizInvite[]>('/simulados/my-sent-invites/'),
};
