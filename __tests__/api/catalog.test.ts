/**
 * Testes de API — catalog.ts
 * Cobre: disciplines, natures, tags, bancas, scoringRules, notices, dismissNotice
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

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { CatalogAPI } = require('@/api/catalog') as typeof import('@/api/catalog');

beforeEach(() => mockFetch.mockReset());

// ─── disciplines ──────────────────────────────────────────────────────────────

describe('CatalogAPI.disciplines', () => {
  it('faz GET /simulados/catalog/disciplines/ sem parâmetros (apenas ativas)', async () => {
    mockOk([{ id: 'd1', name: 'Português', is_active: true }]);
    const result = await CatalogAPI.disciplines();
    const url: string = mockFetch.mock.calls[0][0];
    expect(url).toContain('/simulados/catalog/disciplines/');
    expect(url).not.toContain('all=1');
    expect(result).toHaveLength(1);
  });

  it('faz GET com ?all=1 quando all=true', async () => {
    mockOk([
      { id: 'd1', name: 'Português', is_active: true },
      { id: 'd14', name: 'Descontinuada', is_active: false },
    ]);
    const result = await CatalogAPI.disciplines(true);
    const url: string = mockFetch.mock.calls[0][0];
    expect(url).toContain('all=1');
    expect(result).toHaveLength(2);
  });
});

// ─── natures ──────────────────────────────────────────────────────────────────

describe('CatalogAPI.natures', () => {
  it('faz GET /simulados/catalog/natures/', async () => {
    mockOk([{ id: 'n1', name: 'Objetiva', color: '#6366f1', is_active: true }]);
    const result = await CatalogAPI.natures();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/catalog/natures/');
    expect(result[0].name).toBe('Objetiva');
  });

  it('faz GET com ?all=1 quando all=true', async () => {
    mockOk([
      { id: 'n1', name: 'Objetiva', is_active: true },
      { id: 'n4', name: 'Antiga', is_active: false },
    ]);
    await CatalogAPI.natures(true);
    expect(mockFetch.mock.calls[0][0]).toContain('all=1');
  });
});

// ─── tags ─────────────────────────────────────────────────────────────────────

describe('CatalogAPI.tags', () => {
  it('faz GET /simulados/catalog/tags/', async () => {
    mockOk([{ id: 't1', name: 'Constituição', color: '#6366f1', is_active: true }]);
    const result = await CatalogAPI.tags();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/catalog/tags/');
    expect(result[0].id).toBe('t1');
  });

  it('retorna lista vazia sem erros', async () => {
    mockOk([]);
    const result = await CatalogAPI.tags();
    expect(result).toHaveLength(0);
  });
});

// ─── bancas ───────────────────────────────────────────────────────────────────

describe('CatalogAPI.bancas', () => {
  it('faz GET /simulados/catalog/bancas/', async () => {
    mockOk([
      {
        id: 'b1',
        name: 'FCC',
        sigla: 'FCC',
        is_active: true,
        scoring_rule_id: 'sr1',
        correct_points: 1,
        wrong_points: 0,
        blank_points: 0,
      },
      {
        id: 'b2',
        name: 'CEBRASPE',
        sigla: 'CEBRASPE',
        is_active: true,
        scoring_rule_id: 'sr2',
        correct_points: 1,
        wrong_points: -1,
        blank_points: 0,
      },
    ]);
    const result = await CatalogAPI.bancas();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/catalog/bancas/');
    expect(result).toHaveLength(2);
    expect(result[1].sigla).toBe('CEBRASPE');
  });
});

// ─── scoringRules ─────────────────────────────────────────────────────────────

describe('CatalogAPI.scoringRules', () => {
  it('faz GET /simulados/catalog/scoring-rules/', async () => {
    mockOk([
      { id: 'sr1', name: 'Padrão', correct_points: 1, wrong_points: 0, blank_points: 0 },
      { id: 'sr2', name: 'Nota Negativa', correct_points: 1, wrong_points: -1, blank_points: 0 },
    ]);
    const result = await CatalogAPI.scoringRules();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/catalog/scoring-rules/');
    expect(result).toHaveLength(2);
    expect(result[0].correct_points).toBe(1);
  });
});

// ─── notices ──────────────────────────────────────────────────────────────────

describe('CatalogAPI.notices', () => {
  it('faz GET /simulados/notices/', async () => {
    mockOk([
      {
        id: 'ntc-001',
        title: 'Bem-vindo!',
        message: 'Texto',
        notice_type: 'info',
        priority: 1,
        starts_at: null,
        ends_at: null,
        created_at: '2025-01-01T00:00:00Z',
      },
    ]);
    const result = await CatalogAPI.notices();
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notices/');
    expect(result[0].title).toBe('Bem-vindo!');
    expect(result[0].notice_type).toBe('info');
  });

  it('retorna vários avisos com prioridades diferentes', async () => {
    mockOk([
      { id: 'ntc-001', title: 'Urgente', notice_type: 'warning', priority: 5 },
      { id: 'ntc-002', title: 'Info', notice_type: 'info', priority: 1 },
    ]);
    const result = await CatalogAPI.notices();
    expect(result).toHaveLength(2);
    expect(result[0].priority).toBe(5);
  });
});

describe('CatalogAPI.dismissNotice', () => {
  it('faz POST /simulados/notices/:id/dismiss/', async () => {
    mockOk(null, 204);
    await CatalogAPI.dismissNotice('ntc-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/simulados/notices/ntc-001/dismiss/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });
});
