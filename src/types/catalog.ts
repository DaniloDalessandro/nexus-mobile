export interface Discipline {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  question_count: number;
}

export interface QuizNature {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

export interface ScoringRule {
  id: string;
  name: string;
  correct_points: number;
  wrong_points: number;
  blank_points: number;
}

export interface Banca {
  id: string;
  name: string;
  sigla: string;
  scoring_rule: ScoringRule | null;
  is_active: boolean;
}

export interface GlobalNotice {
  id: string;
  title: string;
  message: string;
  notice_type: 'single' | 'period';
  priority: 'low' | 'medium' | 'high';
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export interface AcademicFormation {
  id: string;
  level: string;
  course: string;
  knowledge_area?: string;
  institution: string;
  city?: string;
  country?: string;
  start_date: string;
  end_date: string | null;
  status: 'in_progress' | 'completed' | 'locked';
  modality: 'in_person' | 'online' | 'hybrid';
  workload?: number;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  obtained_at: string;
  expires_at: string | null;
  validation_url?: string;
  code?: string;
}

export interface Language {
  id: string;
  language: string;
  reading: 'basic' | 'intermediate' | 'advanced' | 'fluent';
  writing: 'basic' | 'intermediate' | 'advanced' | 'fluent';
  speaking: 'basic' | 'intermediate' | 'advanced' | 'fluent';
}

export interface ProfessionalProfile {
  main_area?: string;
  current_role?: string;
  years_of_experience?: number;
  specialization_area?: string;
}
