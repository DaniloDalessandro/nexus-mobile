import { QuestionPlay } from './question';

export interface ParticipationStart {
  participation_id: string;
  attempt_number: number;
  questions: QuestionPlay[];
}

export interface Participation {
  id: string;
  quiz_id: string;
  user_id: string;
  attempt_number: number;
  start_time: string;
  end_time: string | null;
  score: number;
  total_points: number;
  completed: boolean;
}

export interface UserAnswer {
  participation_id: string;
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean;
}

export interface GabaritoAnswer {
  question_id: string;
  question_text: string;
  question_image: string | null;
  question_order: number;
  discipline_name: string | null;
  selected_option_id: string | null;
  selected_option_text: string | null;
  correct_option_id: string;
  correct_option_text: string;
  is_correct: boolean;
  answered: boolean;
  all_options: {
    id: string;
    text: string;
    is_correct: boolean;
  }[];
}

export interface GabaritoResponse {
  participation_id: string;
  quiz_id: string;
  quiz_title: string;
  attempt_number: number;
  started_at: string;
  finished_at: string | null;
  score: number;
  total_points: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  total_questions: number;
  percentage: number;
  time_used_seconds: number;
  scoring_rule: {
    name: string;
    correct_points: number;
    wrong_points: number;
    blank_points: number;
  } | null;
  answers: GabaritoAnswer[];
}

export interface FinishResponse {
  score: number;
  total_points: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  scoring_mode: string;
  scoring_rule: {
    name: string;
    correct_points: number;
    wrong_points: number;
    blank_points: number;
  } | null;
  total_questions: number;
  percentage: number;
  time_used_seconds: number;
  answers: {
    question_id: string;
    question_text: string;
    question_order: number;
    selected_option_id: string | null;
    selected_option_text: string | null;
    correct_option_id: string;
    correct_option_text: string;
    is_correct: boolean;
    answered: boolean;
  }[];
}
