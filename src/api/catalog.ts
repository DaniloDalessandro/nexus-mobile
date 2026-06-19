import { apiRequest } from './client';
import { Discipline, QuizNature, Tag, Banca, ScoringRule, GlobalNotice } from '@/types/catalog';

export const CatalogAPI = {
  disciplines: (all = false) =>
    apiRequest<Discipline[]>(`/simulados/catalog/disciplines/${all ? '?all=1' : ''}`),

  natures: (all = false) =>
    apiRequest<QuizNature[]>(`/simulados/catalog/natures/${all ? '?all=1' : ''}`),

  tags: () => apiRequest<Tag[]>('/simulados/catalog/tags/'),

  bancas: () => apiRequest<Banca[]>('/simulados/catalog/bancas/'),

  scoringRules: () => apiRequest<ScoringRule[]>('/simulados/catalog/scoring-rules/'),

  notices: () => apiRequest<GlobalNotice[]>('/simulados/notices/'),
  dismissNotice: (id: string) =>
    apiRequest<void>(`/simulados/notices/${id}/dismiss/`, { method: 'POST' }),
};
