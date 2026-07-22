export interface Locality {
  id: string;
  state_code: string;
  state_name: string;
  city_name: string;
  immediate_vacancies: number;
  reserve_vacancies: number;
  scope_type: 'nacional' | 'estadual' | 'municipal';
  scope_type_display: string;
}

export interface QuizDiscipline {
  discipline_id: string;
  discipline_name: string;
  question_count: number;
}

export interface MyQuiz {
  id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'published';
  visibility: 'public' | 'private';
  is_active: boolean;
  question_count: number;
  total_points: number;
  nature_name: string | null;
  nature_color: string | null;
  banca_name: string | null;
  banca_sigla: string | null;
  cargo: string;
  orgao: string;
  scoring_mode: 'standard' | 'negative';
  time_limit_minutes: number | null;
  allowed_attempts: number | null;
  start_date: string | null;
  end_date: string | null;
  is_indeterminate: boolean;
  creator_id: string;
  creator_name: string | null;
  disciplines: QuizDiscipline[];
  localities: Locality[];
  invite_code: string | null;
  share_url: string | null;
  origin: 'mine' | 'incorporated';
  shortcut_id: string | null;
  my_last_participation: {
    id: string;
    score: number;
    percentage: number;
    finished_at: string;
  } | null;
  my_attempts_used: number;
  source_quiz_id: string | null;
  created_at: string;
}

export interface QuizCreatePayload {
  title: string;
  description?: string;
  nature: string;
  banca?: string;
  cargo: string;
  orgao?: string;
  edital?: string;
  visibility: 'public' | 'private';
  start_date?: string | null;
  end_date?: string | null;
  is_indeterminate: boolean;
  time_limit_minutes?: number | null;
  allowed_attempts?: number | null;
  scoring_mode: 'standard' | 'negative';
  tiebreak_criteria?: string[];
  max_participants?: number | null;
  disciplines: { discipline_id: string; question_count: number }[];
  localities?: Partial<Locality>[];
}

export type QuizPatchPayload = Partial<QuizCreatePayload> & {
  status?: 'draft' | 'published';
  is_active?: boolean;
};

export interface QuizStats {
  total_quizzes: number;
  active_quizzes: number;
  active_participants: number;
}

export interface RankingEntry {
  position: number;
  user_id: string;
  user_name: string;
  avatar_url: string | null;
  score: number;
  total_points: number;
  percentage: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  time_seconds: number;
  status: string;
  is_me: boolean;
  tiebreak_applied: string | null;
  completed_at: string | null;
}

export interface RankingResponse {
  quiz: {
    id: string;
    title: string;
    description: string | null;
    nature_name: string | null;
    nature_color: string | null;
    banca_name: string | null;
    banca_sigla: string | null;
    question_count: number;
    total_participants: number;
    completed_count: number;
    in_progress_count: number;
    start_date: string | null;
    end_date: string | null;
    is_indeterminate: boolean;
    status: string;
    is_active: boolean;
    cargo: string;
    tiebreak_criteria: string[];
    tiebreak_labels: string[];
    immediate_vacancies: number;
    reserve_vacancies: number;
  };
  ranking: RankingEntry[];
  my_position: number | null;
}

export interface QuizInvite {
  id: string;
  email: string;
  token: string;
  status: 'pending' | 'accepted' | 'declined' | 'revoked' | 'expired';
  created_at: string;
  accepted_at: string | null;
  expires_at: string | null;
  quiz_id: string;
  quiz_title: string;
  quiz_description: string | null;
  quiz_cargo: string | null;
  quiz_visibility: 'public' | 'private' | null;
  quiz_time_limit: number | null;
  quiz_allowed_attempts: number | null;
  quiz_start_date: string | null;
  quiz_end_date: string | null;
  quiz_tiebreak_criteria: string[];
  quiz_nature_name: string | null;
  quiz_banca_name: string | null;
  quiz_banca_sigla: string | null;
  quiz_question_count: number | null;
  creator_name: string | null;
  creator_email: string | null;
}
