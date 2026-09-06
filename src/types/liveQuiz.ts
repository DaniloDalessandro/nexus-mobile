export interface LiveDiscipline {
  id: string;
  name: string;
}

export interface LiveQuizOption {
  id: string;
  text: string;
  order_index: number;
  is_correct?: boolean;
}

export interface LiveQuizQuestion {
  order: number;
  id: string;
  text: string;
  image: string | null;
  options: LiveQuizOption[];
  explanation: string | null;
}

export interface LiveParticipant {
  id: string;
  user_id: string;
  name: string;
  avatar_url: string | null;
  score: number;
  correct_count: number;
  speed_bonus_count: number;
  correct_time_sum: number;
  is_connected: boolean;
  is_removed: boolean;
  position: number;
}

export type LiveQuizStatus = 'draft' | 'waiting' | 'active' | 'finished' | 'cancelled';
export type LiveQuizAdvanceMode = 'timed' | 'first_to_answer';

export interface LiveQuizCard {
  id: string;
  name: string;
  description: string;
  creator_name: string;
  question_count: number;
  participant_count: number;
  max_participants: number;
  disciplines: LiveDiscipline[];
  time_per_question: number;
  advance_mode: LiveQuizAdvanceMode;
  advance_mode_display: string;
  status: LiveQuizStatus;
  status_display: string;
  created_at: string;
  can_join: boolean;
  can_edit: boolean;
  join_code: string | null;
  is_creator: boolean;
}

export interface LiveQuizDetail {
  id: string;
  name: string;
  description: string;
  creator_name: string;
  question_count: number;
  max_participants: number;
  disciplines: LiveDiscipline[];
  time_per_question: number;
  advance_mode: LiveQuizAdvanceMode;
  advance_mode_display: string;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  show_partial_ranking: boolean;
  allow_late_join: boolean;
  pause_between_questions: boolean;
  creator_participates: boolean;
  winner_count: number;
  status: LiveQuizStatus;
  status_display: string;
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
  current_question_index: number;
  current_question_data: LiveQuizQuestion | null;
  seconds_remaining: number | null;
  question_ends_at: string | null;
  participants: LiveParticipant[];
  my_score: number;
  my_position: number | null;
  my_correct_count: number;
  my_speed_bonus_count: number;
  join_code: string | null;
  is_creator: boolean;
  creator_id?: string;
}

export interface LiveQuizRankingEntry {
  id: string;
  user_id: string;
  name: string;
  avatar_url: string | null;
  position: number;
  score: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  speed_bonus_count: number;
  correct_time_sum: number;
  avg_response_time: number;
}

export interface LiveQuizRankingResponse {
  quiz_name: string;
  status: LiveQuizStatus;
  ranking: LiveQuizRankingEntry[];
}

export interface LiveQuizCreatePayload {
  name: string;
  description?: string;
  disciplines: { id: string; question_count: number }[];
  invited_user_ids?: string[];
  time_per_question?: number;
  advance_mode?: LiveQuizAdvanceMode;
  max_participants?: number;
  shuffle_questions?: boolean;
  shuffle_options?: boolean;
  show_partial_ranking?: boolean;
  allow_late_join?: boolean;
  pause_between_questions?: boolean;
  creator_participates?: boolean;
  winner_count?: number;
}

export interface UserSearchResult {
  id: string;
  email: string;
  name: string;
}

// WebSocket events
export type WsEvent =
  | { event: 'connected'; [key: string]: any }
  | { event: 'participant_joined'; ranking: LiveParticipant[]; status: LiveQuizStatus }
  | { event: 'participant_connected'; user_id: string; ranking: LiveParticipant[] }
  | { event: 'participant_disconnected'; user_id: string; ranking: LiveParticipant[] }
  | {
      event: 'quiz_started';
      current_question_index: number;
      question: LiveQuizQuestion;
      seconds_remaining: number;
      question_ends_at: string;
      ranking: LiveParticipant[];
    }
  | {
      event: 'answer_received';
      answered_count: number;
      total_participants: number;
      ranking: LiveParticipant[];
    }
  | {
      event: 'question_closed';
      question: LiveQuizQuestion;
      ranking: LiveParticipant[];
      is_last: boolean;
      transition_seconds: number;
      next_question_index: number | null;
      pause_between_questions: boolean;
    }
  | {
      event: 'next_question';
      current_question_index: number;
      question: LiveQuizQuestion;
      seconds_remaining: number;
      question_ends_at: string;
    }
  | { event: 'quiz_finished'; ranking: LiveParticipant[] }
  | { event: 'quiz_cancelled' }
  | {
      event: 'participant_removed';
      participant_id: string;
      user_id: string;
      reason: string;
      ranking: LiveParticipant[];
    }
  | { event: 'pong' };
