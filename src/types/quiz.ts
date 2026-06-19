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
  tiebreak?: string[];
  disciplines: { discipline_id: string; question_count: number }[];
  localities?: Partial<Locality>[];
}

export type QuizPatchPayload = Partial<QuizCreatePayload> & {
  status?: 'draft' | 'published';
  is_active?: boolean;
};

export interface QuizStats {
  total_quizzes: number;
  total_participations: number;
  total_questions: number;
  avg_score: number;
}

export interface RankingEntry {
  position: number;
  user_id: string;
  user_name: string;
  avatar_url: string | null;
  score: number;
  total_points: number;
  percentage: number;
  duration_seconds: number;
  finished_at: string;
}

export interface QuizInvite {
  id: string;
  quiz_id: string;
  quiz_title: string;
  inviter_name: string;
  invitee_email: string;
  status: 'pending' | 'accepted' | 'declined' | 'revoked';
  created_at: string;
  responded_at: string | null;
}
