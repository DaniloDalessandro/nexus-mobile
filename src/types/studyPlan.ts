export interface StudyPlanTopic {
  id: string;
  name: string;
  order: number;
  from_edital: boolean;
  is_done: boolean;
  toggled_at: string | null;
}

export interface StudyPlanDiscipline {
  id: string;
  name: string;
  priority: number;
  order: number;
  from_edital: boolean;
  total_hours: number;
  weekly_hours: number;
  recommendation: string;
  progress_pct: number;
  topics: StudyPlanTopic[];
}

export interface StudyPlan {
  id: string;
  title: string;
  concurso: string;
  orgao: string;
  cargo: string;
  edital_name: string | null;
  strategy: string;
  total_hours: number;
  daily_hours: number;
  weekly_hours: number;
  source_quiz_id: string | null;
  generated_at: string;
  updated_at: string;
  progress_pct: number;
  topic_count: number;
  done_count: number;
  disciplines: StudyPlanDiscipline[];
}

export interface StudyPlanSummary {
  id: string;
  title: string;
  concurso: string;
  orgao: string;
  cargo: string;
  edital_name: string | null;
  total_hours: number;
  daily_hours: number;
  weekly_hours: number;
  source_quiz_id: string | null;
  generated_at: string;
  updated_at: string;
  is_active: boolean;
  discipline_count: number;
  topic_count: number;
  done_count: number;
  progress_pct: number;
}

export interface JobStatus {
  status: 'pending' | 'running' | 'done' | 'error';
  progress: number;
  message: string;
  plan_id: string | null;
  error: string | null;
}

export interface CargoConcurso {
  cargo: string;
  escolaridade: string;
  vagas: number;
  salario?: string | null;
  vagas_total?: string | null;
  carga_horaria?: string | null;
}

export interface AnalyzeResult {
  concurso: string;
  orgao: string;
  banca?: string | null;
  cargos: CargoConcurso[];
}

export interface AnalyzeEditalStatus {
  status: 'pending' | 'running' | 'done' | 'error';
  progress: number;
  message: string;
  result: AnalyzeResult | null;
  error: string | null;
}
