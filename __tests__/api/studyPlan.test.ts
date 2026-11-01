/**
 * Testes de API — studyPlan.ts
 * Cobre: list, detail, delete, toggleTopic,
 *        analyzeEdital, analyzeStatus,
 *        generate, generateStatus,
 *        generateFromQuiz, generateFromQuizStatus
 */

const mockFetch = jest.fn();
globalThis.fetch = mockFetch;

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn().mockResolvedValue({}),
  clearAll: jest.fn().mockResolvedValue(undefined),
  setFromResponse: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

function mockOk(data: unknown, status = 200) {
  const body = status === 204 ? '' : JSON.stringify(data);
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status,
    text: async () => body,
    json: async () => data,
    headers: { get: () => null },
  });
}

function mockFail(data: unknown, status: number) {
  mockFetch.mockResolvedValueOnce({
    ok: false,
    status,
    text: async () => JSON.stringify(data),
    json: async () => data,
    headers: { get: () => null },
  });
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { StudyPlanAPI } = require('@/api/studyPlan') as typeof import('@/api/studyPlan');

beforeEach(() => mockFetch.mockReset());

const fakeSummary = {
  id: 'sp-001',
  title: 'Plano TRT-2',
  cargo: 'Analista',
  progress_pct: 43,
  topic_count: 28,
  done_count: 12,
};

const fakeDetail = {
  ...fakeSummary,
  disciplines: [
    {
      id: 'spd-1',
      name: 'Português',
      topics: [{ id: 'spt-1', name: 'Concordância', is_done: false }],
    },
  ],
};

// ─── list ─────────────────────────────────────────────────────────────────────

describe('StudyPlanAPI.list', () => {
  it('faz GET /study-plans/ e retorna lista de planos', async () => {
    mockOk([fakeSummary]);
    const result = await StudyPlanAPI.list();
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/');
    expect(mockFetch.mock.calls[0][1]?.method).toBeUndefined();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('sp-001');
    expect(result[0].progress_pct).toBe(43);
  });

  it('retorna lista vazia sem erros', async () => {
    mockOk([]);
    const result = await StudyPlanAPI.list();
    expect(result).toHaveLength(0);
  });
});

// ─── detail ───────────────────────────────────────────────────────────────────

describe('StudyPlanAPI.detail', () => {
  it('faz GET /study-plans/:id/ com disciplinas e tópicos', async () => {
    mockOk(fakeDetail);
    const result = await StudyPlanAPI.detail('sp-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/sp-001/');
    expect(result.disciplines).toHaveLength(1);
    expect(result.disciplines[0].topics).toHaveLength(1);
    expect(result.disciplines[0].topics[0].is_done).toBe(false);
  });

  it('lança erro para plano inexistente (404)', async () => {
    mockFail({ detail: 'Não encontrado' }, 404);
    await expect(StudyPlanAPI.detail('sp-nao-existe')).rejects.toThrow('Não encontrado');
  });
});

// ─── delete ───────────────────────────────────────────────────────────────────

describe('StudyPlanAPI.delete', () => {
  it('faz DELETE /study-plans/:id/', async () => {
    mockOk(null, 204);
    await StudyPlanAPI.delete('sp-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/sp-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── toggleTopic ──────────────────────────────────────────────────────────────

describe('StudyPlanAPI.toggleTopic', () => {
  it('faz PATCH /study-plans/:planId/topics/:topicId/toggle/', async () => {
    mockOk({ id: 'spt-1', is_done: true });
    const result = await StudyPlanAPI.toggleTopic('sp-001', 'spt-1');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/sp-001/topics/spt-1/toggle/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    expect(result.id).toBe('spt-1');
    expect(result.is_done).toBe(true);
  });

  it('alterna de done para not done', async () => {
    mockOk({ id: 'spt-2', is_done: false });
    const result = await StudyPlanAPI.toggleTopic('sp-001', 'spt-2');
    expect(result.is_done).toBe(false);
  });
});

// ─── analyzeEdital ────────────────────────────────────────────────────────────

describe('StudyPlanAPI.analyzeEdital', () => {
  it('faz POST para /study-plans/analyze/ com FormData (campo pdf)', async () => {
    // analyzeEdital usa fetch direto (não apiRequest)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({ job_id: 'job-analyze-123' }),
    });

    const result = await StudyPlanAPI.analyzeEdital({
      uri: 'file:///tmp/edital.pdf',
      name: 'edital.pdf',
      type: 'application/pdf',
    });

    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/analyze/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    // FormData é enviado — não tem Content-Type JSON
    expect(result.job_id).toBe('job-analyze-123');
  });

  it('lança erro quando o upload falha (400)', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: { get: () => null },
      json: async () => ({ detail: 'PDF inválido' }),
    });
    await expect(
      StudyPlanAPI.analyzeEdital({
        uri: 'file:///tmp/bad.pdf',
        name: 'bad.pdf',
        type: 'application/pdf',
      }),
    ).rejects.toThrow('PDF inválido');
  });
});

// ─── analyzeStatus ────────────────────────────────────────────────────────────

describe('StudyPlanAPI.analyzeStatus', () => {
  it('faz GET /study-plans/analyze/:jobId/status/', async () => {
    mockOk({
      status: 'processing',
      progress: 50,
      message: 'Analisando...',
      result: null,
      error: null,
    });
    const result = await StudyPlanAPI.analyzeStatus('job-abc');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/analyze/job-abc/status/');
    expect(result.status).toBe('processing');
    expect(result.progress).toBe(50);
  });

  it('retorna status done com resultado de cargos', async () => {
    mockOk({
      status: 'done',
      progress: 100,
      message: 'Análise concluída',
      result: { concurso: 'TRT-2', cargos: [{ cargo: 'Analista', vagas: 15 }] },
      error: null,
    });
    const result = await StudyPlanAPI.analyzeStatus('job-done');
    expect(result.status).toBe('done');
    expect(result.result?.cargos).toHaveLength(1);
  });
});

// ─── generate ─────────────────────────────────────────────────────────────────

describe('StudyPlanAPI.generate', () => {
  it('faz POST /study-plans/generate/ com job_id e cargo', async () => {
    mockOk({ job_id: 'job-gen-001' });
    const result = await StudyPlanAPI.generate('job-abc', 'Analista Judiciário');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/generate/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.job_id).toBe('job-abc');
    expect(body.cargo).toBe('Analista Judiciário');
    expect(result.job_id).toBe('job-gen-001');
  });
});

// ─── generateStatus ───────────────────────────────────────────────────────────

describe('StudyPlanAPI.generateStatus', () => {
  it('faz GET /study-plans/generate/:jobId/status/', async () => {
    mockOk({ status: 'pending', progress: 0, message: 'Na fila...', plan_id: null, error: null });
    const result = await StudyPlanAPI.generateStatus('job-gen-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/generate/job-gen-001/status/');
    expect(result.status).toBe('pending');
  });

  it('retorna plano criado quando status é done', async () => {
    mockOk({
      status: 'done',
      progress: 100,
      message: 'Plano gerado!',
      plan_id: 'sp-001',
      error: null,
    });
    const result = await StudyPlanAPI.generateStatus('job-gen-001');
    expect(result.status).toBe('done');
    expect(result.plan_id).toBe('sp-001');
  });
});

// ─── generateFromQuiz ─────────────────────────────────────────────────────────

describe('StudyPlanAPI.generateFromQuiz', () => {
  it('faz POST /study-plans/generate-from-quiz/ com dados do quiz', async () => {
    mockOk({ job_id: 'job-fromquiz-001' });
    const result = await StudyPlanAPI.generateFromQuiz({
      quiz_id: 'quiz-001',
      title: 'Plano TRT-2',
      cargo: 'Analista Judiciário',
      orgao: 'TRT-2',
      discipline_names: ['Português', 'Direito Constitucional'],
      banca_name: 'FCC',
      banca_sigla: 'FCC',
    });
    expect(mockFetch.mock.calls[0][0]).toContain('/study-plans/generate-from-quiz/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.quiz_id).toBe('quiz-001');
    expect(body.cargo).toBe('Analista Judiciário');
    expect(body.discipline_names).toHaveLength(2);
    expect(result.job_id).toBe('job-fromquiz-001');
  });

  it('lança erro 409 quando plano já existe para esse quiz', async () => {
    mockFail({ detail: 'Plano já existe para este quiz' }, 409);
    await expect(
      StudyPlanAPI.generateFromQuiz({ title: 'X', cargo: 'Y', quiz_id: 'quiz-001' }),
    ).rejects.toThrow('Plano já existe para este quiz');
  });
});

// ─── generateFromQuizStatus ───────────────────────────────────────────────────

describe('StudyPlanAPI.generateFromQuizStatus', () => {
  it('faz GET /study-plans/generate-from-quiz/:jobId/status/', async () => {
    mockOk({
      status: 'processing',
      progress: 60,
      message: 'Gerando tópicos...',
      plan_id: null,
      error: null,
    });
    const result = await StudyPlanAPI.generateFromQuizStatus('job-fromquiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain(
      '/study-plans/generate-from-quiz/job-fromquiz-001/status/',
    );
    expect(result.status).toBe('processing');
    expect(result.progress).toBe(60);
  });
});
