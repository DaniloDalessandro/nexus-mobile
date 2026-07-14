import { client } from './client';
import type { AnalyzeJob, GenerateJob, StudyPlan } from '@/types/studyPlan';

const BASE = '/study-plans';

async function analyzeEdital(pdfUri: string, fileName: string): Promise<{ job_id: string }> {
  const form = new FormData();
  form.append('pdf', { uri: pdfUri, name: fileName, type: 'application/pdf' } as any);
  const res = await client.post(`${BASE}/analyze/`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

async function analyzeStatus(jobId: string): Promise<AnalyzeJob> {
  const res = await client.get(`${BASE}/analyze/${jobId}/status/`);
  return res.data;
}

async function generatePlan(jobId: string, cargo: string): Promise<{ job_id: string }> {
  const res = await client.post(`${BASE}/generate/`, { job_id: jobId, cargo });
  return res.data;
}

async function generateStatus(jobId: string): Promise<GenerateJob> {
  const res = await client.get(`${BASE}/generate/${jobId}/status/`);
  return res.data;
}

async function list(): Promise<StudyPlan[]> {
  const res = await client.get(`${BASE}/`);
  return res.data;
}

async function detail(id: string): Promise<StudyPlan> {
  const res = await client.get(`${BASE}/${id}/`);
  return res.data;
}

async function deletePlan(id: string): Promise<void> {
  await client.delete(`${BASE}/${id}/`);
}

async function toggleTopic(planId: string, topicId: string): Promise<{ id: string; is_done: boolean }> {
  const res = await client.patch(`${BASE}/${planId}/topics/${topicId}/toggle/`);
  return res.data;
}

export const StudyPlanAPI = {
  analyzeEdital,
  analyzeStatus,
  generatePlan,
  generateStatus,
  list,
  detail,
  deletePlan,
  toggleTopic,
};
