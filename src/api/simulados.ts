import { apiRequest } from './client';
import {
  MyQuiz,
  QuizCreatePayload,
  QuizPatchPayload,
  QuizStats,
  RankingResponse,
  QuizInvite,
} from '@/types/quiz';
import {
  USE_MOCKS,
  mockAsync,
  fakeQuizzes,
  fakeQuizStats,
  fakeRanking,
  fakeInvites,
  fakeMyReceivedInvites,
} from '@/mocks/fixtures';

export const SimuladosAPI = {
  list: () => (USE_MOCKS ? mockAsync(fakeQuizzes) : apiRequest<MyQuiz[]>('/simulados/')),
  meus: () =>
    USE_MOCKS
      ? mockAsync(fakeQuizzes.filter((q) => q.origin === 'mine'))
      : apiRequest<MyQuiz[]>('/simulados/meus/'),
  disponiveis: (params?: { q?: string; page?: number; nature?: string; discipline?: string }) => {
    if (USE_MOCKS) {
      let results = fakeQuizzes.filter(
        (q) => q.status === 'published' && q.visibility === 'public',
      );
      if (params?.q)
        results = results.filter((q) => q.title.toLowerCase().includes(params.q!.toLowerCase()));
      return mockAsync(results);
    }
    const qs = new URLSearchParams({ status: 'published', visibility: 'public' } as any);
    if (params?.q) qs.set('q', params.q);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.nature) qs.set('nature', params.nature);
    if (params?.discipline) qs.set('discipline', params.discipline);
    return apiRequest<MyQuiz[] | { results: MyQuiz[]; count: number }>(
      `/simulados/?${qs.toString()}`,
    );
  },
  detail: (id: string) =>
    USE_MOCKS
      ? mockAsync(fakeQuizzes.find((q) => q.id === id) ?? fakeQuizzes[0])
      : apiRequest<MyQuiz>(`/simulados/${id}/`),
  stats: () => (USE_MOCKS ? mockAsync(fakeQuizStats) : apiRequest<QuizStats>('/simulados/stats/')),
  create: (data: QuizCreatePayload) =>
    USE_MOCKS
      ? mockAsync(fakeQuizzes[0])
      : apiRequest<MyQuiz>('/simulados/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<QuizPatchPayload>) =>
    USE_MOCKS
      ? mockAsync(fakeQuizzes.find((q) => q.id === id) ?? fakeQuizzes[0])
      : apiRequest<MyQuiz>(`/simulados/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    USE_MOCKS
      ? mockAsync(undefined as any)
      : apiRequest<void>(`/simulados/${id}/`, { method: 'DELETE' }),
  incorporate: (id: string) =>
    USE_MOCKS
      ? mockAsync(undefined as any)
      : apiRequest<void>(`/simulados/${id}/incorporar/`, { method: 'POST' }),
  removeIncorporated: (id: string) =>
    USE_MOCKS
      ? mockAsync(undefined as any)
      : apiRequest<void>(`/simulados/${id}/remover-incorporado/`, { method: 'DELETE' }),
  ranking: (id: string) =>
    USE_MOCKS ? mockAsync(fakeRanking) : apiRequest<RankingResponse>(`/simulados/${id}/ranking/`),
  og: (id: string) =>
    USE_MOCKS
      ? mockAsync({
          title: fakeQuizzes[0].title,
          description: '',
          question_count: fakeQuizzes[0].question_count,
          nature_name: fakeQuizzes[0].nature_name,
          banca_name: fakeQuizzes[0].banca_name,
          banca_sigla: fakeQuizzes[0].banca_sigla,
          cargo: fakeQuizzes[0].cargo,
        })
      : apiRequest<{
          title: string;
          description: string;
          question_count: number;
          nature_name: string | null;
          banca_name: string | null;
          banca_sigla: string | null;
          cargo: string;
        }>(`/simulados/${id}/og/`),
  validate: (data: Partial<QuizCreatePayload>) =>
    USE_MOCKS
      ? mockAsync({ valid: true, disciplines: [] })
      : apiRequest<{
          valid: boolean;
          disciplines: {
            discipline_id: string;
            discipline: string;
            available: number;
            required: number;
            ok: boolean;
          }[];
        }>('/simulados/validate/', { method: 'POST', body: JSON.stringify(data) }),
  invites: (id: string) =>
    USE_MOCKS ? mockAsync(fakeInvites) : apiRequest<QuizInvite[]>(`/simulados/${id}/invites/`),
  sendInvite: (id: string, email: string) =>
    USE_MOCKS
      ? mockAsync(fakeInvites[0])
      : apiRequest<QuizInvite>(`/simulados/${id}/invites/`, {
          method: 'POST',
          body: JSON.stringify({ email }),
        }),
  revokeInvite: (id: string, inviteId: string) =>
    USE_MOCKS
      ? mockAsync(undefined as any)
      : apiRequest<void>(`/simulados/${id}/invites/${inviteId}/`, { method: 'DELETE' }),
  respondInvite: (id: string, inviteId: string, action: 'accept' | 'decline') =>
    USE_MOCKS
      ? mockAsync(fakeInvites[0])
      : apiRequest<QuizInvite>(`/simulados/${id}/invites/${inviteId}/respond/`, {
          method: 'POST',
          body: JSON.stringify({ action }),
        }),
  myInvites: () =>
    USE_MOCKS
      ? mockAsync(fakeMyReceivedInvites)
      : apiRequest<QuizInvite[]>('/simulados/my-invites/'),
  mySentInvites: () =>
    USE_MOCKS
      ? mockAsync(fakeInvites.filter((i) => i.status !== 'pending' || true))
      : apiRequest<QuizInvite[]>('/simulados/my-sent-invites/'),
};
