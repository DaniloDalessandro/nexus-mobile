import { apiRequest, getBaseUrl, getApiHost } from './client';
import CookieManager from '@react-native-cookies/cookies';
import { StudyPlan, StudyPlanSummary, JobStatus, AnalyzeEditalStatus } from '@/types/studyPlan';

async function uploadEdital(file: {
  uri: string;
  name: string;
  type: string;
}): Promise<{ job_id: string }> {
  const apiHost = getApiHost();
  const cookies = await CookieManager.get(apiHost).catch(() => ({}) as Record<string, any>);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]: [string, any]) => `${k}=${v.value}`)
    .join('; ');

  const formData = new FormData();
  formData.append('pdf', file as any);

  const response = await fetch(`${getBaseUrl()}/study-plans/analyze/`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      Cookie: cookieHeader,
    },
    body: formData,
    credentials: 'include',
  });

  const setCookieHeader = response.headers.get('set-cookie');
  if (setCookieHeader) {
    try {
      await CookieManager.setFromResponse(apiHost, setCookieHeader);
    } catch {}
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Erro desconhecido' }));
    throw new Error(err?.detail || err?.error || JSON.stringify(err));
  }
  return response.json();
}

export const StudyPlanAPI = {
  list: () => apiRequest<StudyPlanSummary[]>('/study-plans/'),

  detail: (id: string) => apiRequest<StudyPlan>(`/study-plans/${id}/`),

  delete: (id: string) => apiRequest<void>(`/study-plans/${id}/`, { method: 'DELETE' }),

  toggleTopic: (planId: string, topicId: string) =>
    apiRequest<{ id: string; is_done: boolean }>(
      `/study-plans/${planId}/topics/${topicId}/toggle/`,
      { method: 'PATCH' },
    ),

  analyzeEdital: (file: { uri: string; name: string; type: string }) => uploadEdital(file),

  analyzeStatus: (jobId: string) =>
    apiRequest<AnalyzeEditalStatus>(`/study-plans/analyze/${jobId}/status/`),

  generate: (jobId: string, cargo: string) =>
    apiRequest<{ job_id: string }>('/study-plans/generate/', {
      method: 'POST',
      body: JSON.stringify({ job_id: jobId, cargo }),
    }),

  generateStatus: (jobId: string) =>
    apiRequest<JobStatus>(`/study-plans/generate/${jobId}/status/`),

  generateFromQuiz: (data: {
    quiz_id?: string;
    title: string;
    cargo: string;
    orgao?: string;
    description?: string;
    discipline_names?: string[];
    banca_name?: string;
    banca_sigla?: string;
    nature_name?: string;
  }) =>
    apiRequest<{ job_id: string }>('/study-plans/generate-from-quiz/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  generateFromQuizStatus: (jobId: string) =>
    apiRequest<JobStatus>(`/study-plans/generate-from-quiz/${jobId}/status/`),
};
