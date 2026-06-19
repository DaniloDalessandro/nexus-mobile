import { apiRequest, apiStream, uploadMultipart } from './client';

export interface AiCargo { id: string; nome: string; }
export interface AiCota { id: string; nome: string; }
export interface AiLocalidade {
  id: string;
  cidade: string;
  estado: string;
  vagas_imediatas: number;
  vagas_reserva: number;
}

export const AiSimuladoAPI = {
  cargos: (formData: FormData) =>
    apiRequest<{ cargos: AiCargo[] }>('/simulados/ai/simulado/cargos/', { method: 'POST', formData }),
  cotas: (formData: FormData) =>
    apiRequest<{ cotas: AiCota[] }>('/simulados/ai/simulado/cotas/', { method: 'POST', formData }),
  localidades: (formData: FormData) =>
    apiRequest<{ localidades: AiLocalidade[] }>(
      '/simulados/ai/simulado/localidades/',
      { method: 'POST', formData },
    ),
  gerar: (formData: FormData) =>
    apiRequest<{ job_id: string }>('/simulados/ai/simulado/gerar/', { method: 'POST', formData }),
  stream: (jobId: string, onEvent: (data: any) => void) =>
    apiStream(`/simulados/ai/simulado/${jobId}/stream/`, onEvent),
  status: (jobId: string) =>
    apiRequest<{ status: string; progress: number; message: string; phase: string }>(
      `/simulados/ai/simulado/${jobId}/status/`,
    ),
  feedback: (data: { question_id: string; kind: 'thumbs_up' | 'thumbs_down' | 'reported'; job_id?: string; comment?: string }) =>
    apiRequest<void>('/simulados/ai/simulado/feedback/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export { uploadMultipart };
