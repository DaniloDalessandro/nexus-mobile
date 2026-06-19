export interface Option {
  id: string;
  text: string;
  is_correct: boolean;
  order_index: number;
}

export interface Question {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  is_active: boolean;
  points: number;
  nature: string | null;
  nature_name: string | null;
  discipline: string | null;
  discipline_name: string | null;
  banca: string | null;
  banca_name: string | null;
  tags: string[];
  options: Option[];
  created_at: string;
}

export interface QuestionPlay {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  options: { id: string; text: string; order_index: number }[];
}

export interface QuestionCreate {
  text: string;
  type: 'multiple_choice' | 'true_false';
  nature?: string;
  discipline?: string;
  banca?: string;
  tags?: string[];
  is_active: boolean;
  options: { text: string; is_correct: boolean }[];
}
