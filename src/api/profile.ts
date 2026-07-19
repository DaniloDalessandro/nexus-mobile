import { apiRequest } from './client';
import { Profile } from '@/types/auth';
import { AcademicFormation, Certification, Language, ProfessionalProfile } from '@/types/catalog';

export interface AvatarItem {
  id: string;
  category: string;
  label: string;
  url: string;
}

export interface AvatarCatalog {
  categories: Record<string, { label: string; avatars: AvatarItem[] }>;
}

export const ProfileAPI = {
  update: (data: Partial<Profile>) =>
    apiRequest<Profile>('/accounts/profile/', { method: 'PATCH', body: JSON.stringify(data) }),

  getAvatars: () => apiRequest<AvatarCatalog>('/accounts/avatars/'),

  updateAvatar: (avatar_url: string) =>
    apiRequest<Profile>('/accounts/profile/', {
      method: 'PATCH',
      body: JSON.stringify({ avatar_url }),
    }),

  academic: {
    list: () => apiRequest<AcademicFormation[]>('/accounts/me/academic/'),
    create: (data: Partial<AcademicFormation>) =>
      apiRequest<AcademicFormation>('/accounts/me/academic/', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<AcademicFormation>) =>
      apiRequest<AcademicFormation>(`/accounts/me/academic/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) => apiRequest<void>(`/accounts/me/academic/${id}/`, { method: 'DELETE' }),
  },

  certifications: {
    list: () => apiRequest<Certification[]>('/accounts/me/certifications/'),
    create: (data: Partial<Certification>) =>
      apiRequest<Certification>('/accounts/me/certifications/', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Certification>) =>
      apiRequest<Certification>(`/accounts/me/certifications/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiRequest<void>(`/accounts/me/certifications/${id}/`, { method: 'DELETE' }),
  },

  languages: {
    list: () => apiRequest<Language[]>('/accounts/me/languages/'),
    create: (data: Partial<Language>) =>
      apiRequest<Language>('/accounts/me/languages/', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Language>) =>
      apiRequest<Language>(`/accounts/me/languages/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) => apiRequest<void>(`/accounts/me/languages/${id}/`, { method: 'DELETE' }),
  },

  professional: {
    get: () => apiRequest<ProfessionalProfile>('/accounts/me/professional/'),
    update: (data: Partial<ProfessionalProfile>) =>
      apiRequest<ProfessionalProfile>('/accounts/me/professional/', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    create: (data: Partial<ProfessionalProfile>) =>
      apiRequest<ProfessionalProfile>('/accounts/me/professional/', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
};
