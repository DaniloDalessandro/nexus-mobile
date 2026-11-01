/**
 * Testes de API — simulados.ts
 * Cobre: list, meus, disponiveis, detail, stats, create, update, delete,
 *        incorporate, removeIncorporated, ranking, og, validate,
 *        invites, sendInvite, revokeInvite, respondInvite, myInvites, mySentInvites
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
const { SimuladosAPI } = require('@/api/simulados') as typeof import('@/api/simulados');

const fakeQuiz = {
  id: 'quiz-001',
  title: 'Simulado Teste',
  status: 'published',
  visibility: 'public',
  is_active: true,
  question_count: 50,
};

const fakeInvite = {
  id: 'inv-001',
  email: 'user@email.com',
  status: 'pending',
  quiz_id: 'quiz-001',
};

beforeEach(() => mockFetch.mockReset());

// ─── list ─────────────────────────────────────────────────────────────────────

describe('SimuladosAPI.list', () => {
  it('faz GET /simulados/ e retorna lista', async () => {
    mockOk([fakeQuiz]);
    const result = await SimuladosAPI.list();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/');
    expect(mockFetch.mock.calls[0][1]?.method).toBeUndefined(); // GET padrão
    expect(result).toHaveLength(1);
  });
});

// ─── meus ─────────────────────────────────────────────────────────────────────

describe('SimuladosAPI.meus', () => {
  it('faz GET /simulados/meus/', async () => {
    mockOk([fakeQuiz]);
    await SimuladosAPI.meus();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/meus/');
  });
});

// ─── disponiveis ──────────────────────────────────────────────────────────────

describe('SimuladosAPI.disponiveis', () => {
  it('faz GET /simulados/ com filtros de status e visibilidade', async () => {
    mockOk([fakeQuiz]);
    await SimuladosAPI.disponiveis();
    const url: string = mockFetch.mock.calls[0][0];
    expect(url).toContain('status=published');
    expect(url).toContain('visibility=public');
  });

  it('adiciona parâmetro q quando informado', async () => {
    mockOk([fakeQuiz]);
    await SimuladosAPI.disponiveis({ q: 'TRT' });
    const url: string = mockFetch.mock.calls[0][0];
    expect(url).toContain('q=TRT');
  });

  it('adiciona parâmetros de natureza e disciplina', async () => {
    mockOk([]);
    await SimuladosAPI.disponiveis({ nature: 'n1', discipline: 'd1', page: 2 });
    const url: string = mockFetch.mock.calls[0][0];
    expect(url).toContain('nature=n1');
    expect(url).toContain('discipline=d1');
    expect(url).toContain('page=2');
  });
});

// ─── detail ───────────────────────────────────────────────────────────────────

describe('SimuladosAPI.detail', () => {
  it('faz GET /simulados/:id/', async () => {
    mockOk(fakeQuiz);
    const result = await SimuladosAPI.detail('quiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/');
    expect((result as any).id).toBe('quiz-001');
  });
});

// ─── stats ────────────────────────────────────────────────────────────────────

describe('SimuladosAPI.stats', () => {
  it('faz GET /simulados/stats/', async () => {
    mockOk({ total_quizzes: 5, active_quizzes: 4, active_participants: 127 });
    const result = await SimuladosAPI.stats();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/stats/');
    expect(result.total_quizzes).toBe(5);
    expect(result.active_participants).toBe(127);
  });
});

// ─── create ───────────────────────────────────────────────────────────────────

describe('SimuladosAPI.create', () => {
  it('faz POST /simulados/ com payload', async () => {
    mockOk({ ...fakeQuiz, id: 'quiz-new' });
    const payload = {
      title: 'Novo Simulado',
      nature: 'objetivo',
      cargo: 'Analista',
      visibility: 'public' as const,
      scoring_mode: 'standard' as const,
      is_indeterminate: true,
      disciplines: [{ discipline_id: 'd1', question_count: 10 }],
      localities: [],
    };
    const result = await SimuladosAPI.create(payload);
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.title).toBe('Novo Simulado');
    expect(body.disciplines[0].discipline_id).toBe('d1');
    expect((result as any).id).toBe('quiz-new');
  });
});

// ─── update ───────────────────────────────────────────────────────────────────

describe('SimuladosAPI.update', () => {
  it('faz PATCH /simulados/:id/ com dados parciais', async () => {
    mockOk({ ...fakeQuiz, title: 'Título Atualizado' });
    await SimuladosAPI.update('quiz-001', { title: 'Título Atualizado' });
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.title).toBe('Título Atualizado');
  });
});

// ─── delete ───────────────────────────────────────────────────────────────────

describe('SimuladosAPI.delete', () => {
  it('faz DELETE /simulados/:id/', async () => {
    mockOk(null, 204);
    await SimuladosAPI.delete('quiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── incorporate / removeIncorporated ────────────────────────────────────────

describe('SimuladosAPI.incorporate', () => {
  it('faz POST /simulados/:id/incorporar/', async () => {
    mockOk(null, 204);
    await SimuladosAPI.incorporate('quiz-003');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-003/incorporar/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });
});

describe('SimuladosAPI.removeIncorporated', () => {
  it('faz DELETE /simulados/:id/remover-incorporado/', async () => {
    mockOk(null, 204);
    await SimuladosAPI.removeIncorporated('quiz-003');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-003/remover-incorporado/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── ranking ──────────────────────────────────────────────────────────────────

describe('SimuladosAPI.ranking', () => {
  it('faz GET /simulados/:id/ranking/ e retorna estrutura correta', async () => {
    const fakeRanking = {
      quiz: { id: 'quiz-001', title: 'Simulado Teste' },
      ranking: [{ position: 1, user_id: 'u1', score: 48, is_me: false }],
      my_position: null,
    };
    mockOk(fakeRanking);
    const result = await SimuladosAPI.ranking('quiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/ranking/');
    expect(result.ranking).toHaveLength(1);
    expect(result.ranking[0].position).toBe(1);
  });
});

// ─── og ───────────────────────────────────────────────────────────────────────

describe('SimuladosAPI.og', () => {
  it('faz GET /simulados/:id/og/', async () => {
    mockOk({
      title: 'Simulado',
      description: '',
      question_count: 50,
      nature_name: 'Objetiva',
      banca_name: 'FCC',
      banca_sigla: 'FCC',
      cargo: 'Analista',
    });
    const result = await SimuladosAPI.og('quiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/og/');
    expect(result.question_count).toBe(50);
  });
});

// ─── validate ─────────────────────────────────────────────────────────────────

describe('SimuladosAPI.validate', () => {
  it('faz POST /simulados/validate/ com payload', async () => {
    mockOk({ valid: true, disciplines: [] });
    const result = await SimuladosAPI.validate({ title: 'Teste', disciplines: [] });
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/validate/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    expect(result.valid).toBe(true);
  });

  it('retorna inválido com detalhes por disciplina', async () => {
    mockOk({
      valid: false,
      disciplines: [
        { discipline_id: 'd1', discipline: 'Português', available: 5, required: 10, ok: false },
      ],
    });
    const result = await SimuladosAPI.validate({
      disciplines: [{ discipline_id: 'd1', question_count: 10 }],
    });
    expect(result.valid).toBe(false);
    expect(result.disciplines[0].ok).toBe(false);
  });
});

// ─── invites ──────────────────────────────────────────────────────────────────

describe('SimuladosAPI.invites', () => {
  it('faz GET /simulados/:id/invites/', async () => {
    mockOk([fakeInvite]);
    const result = await SimuladosAPI.invites('quiz-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/invites/');
    expect(result).toHaveLength(1);
  });
});

describe('SimuladosAPI.sendInvite', () => {
  it('faz POST /simulados/:id/invites/ com email', async () => {
    mockOk(fakeInvite);
    await SimuladosAPI.sendInvite('quiz-001', 'user@email.com');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/invites/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.email).toBe('user@email.com');
  });
});

describe('SimuladosAPI.revokeInvite', () => {
  it('faz DELETE /simulados/:id/invites/:inviteId/', async () => {
    mockOk(null, 204);
    await SimuladosAPI.revokeInvite('quiz-001', 'inv-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/invites/inv-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

describe('SimuladosAPI.respondInvite', () => {
  it('faz POST accept com action correta', async () => {
    mockOk({ ...fakeInvite, status: 'accepted' });
    await SimuladosAPI.respondInvite('quiz-001', 'inv-001', 'accept');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/quiz-001/invites/inv-001/respond/');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.action).toBe('accept');
  });

  it('faz POST decline com action correta', async () => {
    mockOk({ ...fakeInvite, status: 'declined' });
    await SimuladosAPI.respondInvite('quiz-003', 'inv-101', 'decline');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.action).toBe('decline');
  });
});

describe('SimuladosAPI.myInvites', () => {
  it('faz GET /simulados/my-invites/', async () => {
    mockOk([fakeInvite]);
    const result = await SimuladosAPI.myInvites();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/my-invites/');
    expect(result).toHaveLength(1);
  });
});

describe('SimuladosAPI.mySentInvites', () => {
  it('faz GET /simulados/my-sent-invites/', async () => {
    mockOk([fakeInvite]);
    await SimuladosAPI.mySentInvites();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/my-sent-invites/');
  });
});

// ─── error handling ───────────────────────────────────────────────────────────

describe('SimuladosAPI — erro 404', () => {
  it('lança ApiError ao buscar simulado inexistente', async () => {
    mockFail({ detail: 'Não encontrado' }, 404);
    await expect(SimuladosAPI.detail('quiz-nao-existe')).rejects.toThrow('Não encontrado');
  });
});

describe('SimuladosAPI — erro 400 no create', () => {
  it('lança ApiError ao criar com dados inválidos', async () => {
    mockFail({ detail: 'Título obrigatório' }, 400);
    await expect(SimuladosAPI.create({} as any)).rejects.toThrow('Título obrigatório');
  });
});
