export type JobStatus = 'pending' | 'running' | 'done' | 'error';

export interface AnalyzeJob {
  status: JobStatus;
  progress: number;
  message: string;
  result?: AnalyzeResult;
  error?: string;
}

export interface AnalyzeResult {
  orgao: string;
  concurso: string;
  banca: string;
  cargos: CargoConcurso[];
}

export interface CargoConcurso {
  cargo: string;
  escolaridade: string;
  requisitos?: string | null;
  salario?: string | null;
  carga_horaria?: string | null;
  vagas_total?: number;
  cidades?: { cidade: string; estado: string; vagas: number }[];
}

export interface GenerateJob {
  status: JobStatus;
  progress: number;
  message: string;
  plan_id?: string;
  error?: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  concurso: string;
  orgao: string;
  cargo: string;
  edital_name: string;
  strategy: string;
  total_hours: number;
  daily_hours: number;
  weekly_hours: number;
  progress_percent: number;
  created_at: string;
  disciplines: StudyPlanDiscipline[];
}

export interface StudyPlanDiscipline {
  id: string;
  name: string;
  priority: number;
  order: number;
  total_hours: number;
  weekly_hours: number;
  recommendation: string;
  topics: StudyPlanTopic[];
}

export interface StudyPlanTopic {
  id: string;
  name: string;
  order: number;
  is_done: boolean;
}
