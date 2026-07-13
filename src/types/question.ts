export interface Option {
  id: string;
  text: string;
  is_correct: boolean;
  order_index: number;
}

export interface QuestionTag {
  id: string;
  name: string;
  color: string;
}

export interface Question {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  is_active: boolean;
  points: number;
  order_index: number;
  nature_id: string | null;
  nature_name: string | null;
  discipline_id: string | null;
  discipline_name: string | null;
  discipline_slug: string | null;
  banca_id: string | null;
  banca_name: string | null;
  tags: QuestionTag[];
  options: Option[];
  created_at: string;
  updated_at: string;
  created_by_name: string | null;
  updated_by_name: string | null;
}

export interface QuestionPlay {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  points: number;
  order_index: number;
  options: { id: string; text: string; order_index: number }[];
  banca_name: string | null;
  banca_sigla: string | null;
  discipline_name?: string | null;
}

export interface QuestionCreate {
  text: string;
  type: 'multiple_choice' | 'true_false';
  nature?: string;
  discipline?: string;
  banca?: string;
  tags?: string[];
  is_active: boolean;
  order_index?: number;
  options: { text: string; is_correct: boolean; order_index?: number }[];
}
