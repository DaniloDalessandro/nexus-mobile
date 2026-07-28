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
  slug?: string;
  sigla: string;
  is_active: boolean;
  scoring_rule_id: string | null;
  scoring_rule_name: string | null;
  correct_points: number;
  wrong_points: number;
  blank_points: number;
}

export interface GlobalNotice {
  id: string;
  title: string;
  message: string;
  notice_type: 'info' | 'warning' | 'error' | 'success';
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface AcademicFormation {
  id: string;
  level: string;
  course_name: string;
  knowledge_area?: string;
  institution: string;
  city?: string;
  country?: string;
  start_date: string;
  end_date: string | null;
  status: 'em_andamento' | 'concluido' | 'trancado' | 'abandonado';
  modality: 'presencial' | 'semipresencial' | 'ead';
  workload?: number;
  order?: number;
}

export interface Certification {
  id: string;
  name: string;
  issuing_institution: string;
  obtained_date: string;
  expiry_date: string | null;
  validation_url?: string;
  certification_code?: string;
  is_active?: boolean;
}

export interface Language {
  id: string;
  language: string;
  reading_level: 'basico' | 'intermediario' | 'avancado' | 'fluente' | 'nativo';
  writing_level: 'basico' | 'intermediario' | 'avancado' | 'fluente' | 'nativo';
  speaking_level: 'basico' | 'intermediario' | 'avancado' | 'fluente' | 'nativo';
}

export interface ProfessionalProfile {
  main_area?: string;
  current_position?: string;
  years_experience?: number;
  specialization_area?: string;
}
