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

export interface GabaritoItem {
  question: {
    id: string;
    text: string;
    image: string | null;
    type: 'multiple_choice' | 'true_false';
  };
  options: {
    id: string;
    text: string;
    is_correct: boolean;
    order_index: number;
  }[];
  correct_option_id: string;
  user_option_id: string | null;
  is_correct: boolean;
}

export interface GabaritoResponse {
  participation: Participation;
  items: GabaritoItem[];
  score: number;
  total_points: number;
  percentage: number;
}

export interface FinishResponse {
  id: string;
  score: number;
  total_points: number;
  percentage: number;
  duration_seconds: number;
  completed: boolean;
}
