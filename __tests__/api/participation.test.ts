/**
 * Testes de API — participation.ts
 * Cobre: start, answer, finish, gabarito, myPerformance, feedback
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
  const body = JSON.stringify(data);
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
const { ParticipationAPI } = require('@/api/participation') as typeof import('@/api/participation');

beforeEach(() => mockFetch.mockReset());

const QUIZ_ID = 'quiz-001';
const PART_ID = 'part-001';

// ─── start ────────────────────────────────────────────────────────────────────

describe('ParticipationAPI.start', () => {
  it('faz POST /simulados/:quizId/participate/', async () => {
    mockOk({ participation_id: PART_ID, attempt_number: 1, questions: [] });
    const result = await ParticipationAPI.start(QUIZ_ID);
    expect(mockFetch.mock.calls[0][0]).toContain(`/simulados/${QUIZ_ID}/participate/`);
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    expect(result.participation_id).toBe(PART_ID);
    expect(result.attempt_number).toBe(1);
    expect(Array.isArray(result.questions)).toBe(true);
  });

  it('retorna questões na lista de participação', async () => {
    const fakeQuestion = {
      id: 'q1',
      text: 'Pergunta?',
      type: 'multiple_choice',
      points: 1,
      order_index: 1,
      options: [],
    };
    mockOk({ participation_id: PART_ID, attempt_number: 2, questions: [fakeQuestion] });
    const result = await ParticipationAPI.start(QUIZ_ID);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].id).toBe('q1');
    expect(result.attempt_number).toBe(2);
  });

  it('lança erro ao tentar iniciar simulado sem tentativas restantes', async () => {
    mockFail({ detail: 'Tentativas esgotadas' }, 403);
    await expect(ParticipationAPI.start(QUIZ_ID)).rejects.toThrow('Tentativas esgotadas');
  });
});

// ─── answer ───────────────────────────────────────────────────────────────────

describe('ParticipationAPI.answer', () => {
  it('faz POST /participate/:partId/answer/ com question_id e option_id', async () => {
    mockOk({ is_correct: true, points: 1 });
    const result = await ParticipationAPI.answer(QUIZ_ID, PART_ID, 'q1', 'o1a');
    expect(mockFetch.mock.calls[0][0]).toContain(
      `/simulados/${QUIZ_ID}/participate/${PART_ID}/answer/`,
    );
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.question_id).toBe('q1');
    expect(body.option_id).toBe('o1a');
    expect(result.is_correct).toBe(true);
    expect(result.points).toBe(1);
  });

  it('não envia option_id quando null (questão em branco)', async () => {
    mockOk({ is_correct: false, points: 0 });
    await ParticipationAPI.answer(QUIZ_ID, PART_ID, 'q2', null);
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.question_id).toBe('q2');
    expect(body.option_id).toBeUndefined();
  });

  it('retorna pontuação negativa para banca com desconto', async () => {
    mockOk({ is_correct: false, points: -1 });
    const result = await ParticipationAPI.answer(QUIZ_ID, PART_ID, 'q3', 'o3c');
    expect(result.is_correct).toBe(false);
    expect(result.points).toBe(-1);
  });
});

// ─── finish ───────────────────────────────────────────────────────────────────

describe('ParticipationAPI.finish', () => {
  it('faz POST /participate/:partId/finish/', async () => {
    mockOk({
      score: 38,
      total_points: 50,
      correct_count: 38,
      wrong_count: 10,
      unanswered_count: 2,
      percentage: 76,
      time_used_seconds: 7200,
      scoring_mode: 'standard',
    });
    const result = await ParticipationAPI.finish(QUIZ_ID, PART_ID);
    expect(mockFetch.mock.calls[0][0]).toContain(
      `/simulados/${QUIZ_ID}/participate/${PART_ID}/finish/`,
    );
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    expect(result.score).toBe(38);
    expect(result.percentage).toBe(76);
    expect(result.time_used_seconds).toBe(7200);
  });
});

// ─── gabarito ─────────────────────────────────────────────────────────────────

describe('ParticipationAPI.gabarito', () => {
  it('faz GET /participate/:partId/gabarito/', async () => {
    mockOk({
      participation_id: PART_ID,
      quiz_id: QUIZ_ID,
      score: 38,
      percentage: 76,
      answers: [],
    });
    const result = await ParticipationAPI.gabarito(QUIZ_ID, PART_ID);
    expect(mockFetch.mock.calls[0][0]).toContain(
      `/simulados/${QUIZ_ID}/participate/${PART_ID}/gabarito/`,
    );
    // método padrão GET (sem method explícito)
    expect(mockFetch.mock.calls[0][1]?.method).toBeUndefined();
    expect(result.participation_id).toBe(PART_ID);
    expect(result.score).toBe(38);
  });

  it('retorna respostas com is_correct para cada questão', async () => {
    mockOk({
      participation_id: PART_ID,
      quiz_id: QUIZ_ID,
      score: 4,
      percentage: 80,
      answers: [
        {
          question_id: 'q1',
          is_correct: true,
          selected_option_id: 'o1a',
          correct_option_id: 'o1a',
        },
        {
          question_id: 'q2',
          is_correct: false,
          selected_option_id: 'o2b',
          correct_option_id: 'o2d',
        },
      ],
    });
    const result = await ParticipationAPI.gabarito(QUIZ_ID, PART_ID);
    expect(result.answers).toHaveLength(2);
    expect(result.answers[0].is_correct).toBe(true);
    expect(result.answers[1].is_correct).toBe(false);
  });
});

// ─── myPerformance ────────────────────────────────────────────────────────────

describe('ParticipationAPI.myPerformance', () => {
  it('faz GET /simulados/:quizId/meu-desempenho/', async () => {
    mockOk({
      percentage: 76,
      correct_count: 38,
      wrong_count: 10,
      unanswered_count: 2,
      best_percentage: 80,
      attempts: 2,
    });
    const result = await ParticipationAPI.myPerformance(QUIZ_ID);
    expect(mockFetch.mock.calls[0][0]).toContain(`/simulados/${QUIZ_ID}/meu-desempenho/`);
    expect((result as any).percentage).toBe(76);
    expect((result as any).attempts).toBe(2);
  });
});

// ─── feedback ─────────────────────────────────────────────────────────────────

describe('ParticipationAPI.feedback', () => {
  it('faz POST /simulados/:quizId/feedback/ com mensagem', async () => {
    mockOk({ response: 'Ótimo resultado! Recomendo revisar Direito Administrativo.' });
    const result = await ParticipationAPI.feedback(QUIZ_ID, 'Como fui?');
    expect(mockFetch.mock.calls[0][0]).toContain(`/simulados/${QUIZ_ID}/feedback/`);
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.message).toBe('Como fui?');
    expect(body.history).toBeUndefined();
    expect(result.response).toContain('Ótimo resultado!');
  });

  it('inclui histórico de conversa quando fornecido', async () => {
    mockOk({ response: 'Com base no histórico, foque em Português.' });
    const history = [
      { role: 'user', content: 'Como melhorar?' },
      { role: 'assistant', content: 'Estude mais.' },
    ];
    await ParticipationAPI.feedback(QUIZ_ID, 'E agora?', history);
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.history).toHaveLength(2);
    expect(body.history[0].role).toBe('user');
  });
});
