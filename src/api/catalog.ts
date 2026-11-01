import { apiRequest } from './client';
import { Discipline, QuizNature, Tag, Banca, ScoringRule, GlobalNotice } from '@/types/catalog';
import {
  USE_MOCKS,
  mockAsync,
  fakeDisciplines,
  fakeNatures,
  fakeTags,
  fakeBancas,
  fakeScoringRules,
  fakeNotices,
} from '@/mocks/fixtures';

export const CatalogAPI = {
  disciplines: (all = false) =>
    USE_MOCKS
      ? mockAsync(all ? fakeDisciplines : fakeDisciplines.filter((d) => d.is_active))
      : apiRequest<Discipline[]>(`/simulados/catalog/disciplines/${all ? '?all=1' : ''}`),

  natures: (all = false) =>
    USE_MOCKS
      ? mockAsync(all ? fakeNatures : fakeNatures.filter((n) => n.is_active))
      : apiRequest<QuizNature[]>(`/simulados/catalog/natures/${all ? '?all=1' : ''}`),

  tags: () => (USE_MOCKS ? mockAsync(fakeTags) : apiRequest<Tag[]>('/simulados/catalog/tags/')),

  bancas: () =>
    USE_MOCKS ? mockAsync(fakeBancas) : apiRequest<Banca[]>('/simulados/catalog/bancas/'),

  scoringRules: () =>
    USE_MOCKS
      ? mockAsync(fakeScoringRules)
      : apiRequest<ScoringRule[]>('/simulados/catalog/scoring-rules/'),

  notices: () =>
    USE_MOCKS ? mockAsync(fakeNotices) : apiRequest<GlobalNotice[]>('/simulados/notices/'),
  dismissNotice: (id: string) =>
    USE_MOCKS
      ? mockAsync(undefined as any)
      : apiRequest<void>(`/simulados/notices/${id}/dismiss/`, { method: 'POST' }),
};
