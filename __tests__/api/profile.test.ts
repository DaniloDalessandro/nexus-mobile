/**
 * Testes de API — profile.ts
 * Cobre: update, getAvatars, updateAvatar,
 *        academic.list/create/update/delete,
 *        certifications.list/create/update/delete,
 *        languages.list/create/update/delete,
 *        professional.get/update/create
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
const { ProfileAPI } = require('@/api/profile') as typeof import('@/api/profile');

beforeEach(() => mockFetch.mockReset());

const fakeProfile = {
  id: 'prof-001',
  first_name: 'João',
  last_name: 'Silva',
  full_name: 'João Silva',
};

// ─── update ───────────────────────────────────────────────────────────────────

describe('ProfileAPI.update', () => {
  it('faz PATCH /accounts/profile/ com dados parciais', async () => {
    mockOk({ ...fakeProfile, city: 'São Paulo' });
    const result = await ProfileAPI.update({ city: 'São Paulo', state: 'SP' });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/profile/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.city).toBe('São Paulo');
    expect(body.state).toBe('SP');
    expect((result as any).city).toBe('São Paulo');
  });

  it('atualiza campos booleanos como is_mesario', async () => {
    mockOk({ ...fakeProfile, is_mesario: true });
    await ProfileAPI.update({ is_mesario: true });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.is_mesario).toBe(true);
  });
});

// ─── getAvatars ───────────────────────────────────────────────────────────────

describe('ProfileAPI.getAvatars', () => {
  it('faz GET /accounts/avatars/', async () => {
    mockOk({
      categories: {
        animals: {
          label: 'Animais',
          avatars: [
            { id: 'av-1', category: 'animals', label: 'Gato', url: 'https://ex.com/cat.png' },
          ],
        },
      },
    });
    const result = await ProfileAPI.getAvatars();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/avatars/');
    expect(result.categories.animals.avatars).toHaveLength(1);
  });
});

// ─── updateAvatar ─────────────────────────────────────────────────────────────

describe('ProfileAPI.updateAvatar', () => {
  it('faz PATCH /accounts/profile/ com avatar_url', async () => {
    mockOk({ ...fakeProfile, avatar_url: 'https://ex.com/cat.png' });
    await ProfileAPI.updateAvatar('https://ex.com/cat.png');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/profile/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.avatar_url).toBe('https://ex.com/cat.png');
  });
});

// ─── academic ─────────────────────────────────────────────────────────────────

describe('ProfileAPI.academic.list', () => {
  it('faz GET /accounts/me/academic/', async () => {
    mockOk([{ id: 'af-001', level: 'Bacharelado', course_name: 'Direito', status: 'concluido' }]);
    const result = await ProfileAPI.academic.list();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/academic/');
    expect(result).toHaveLength(1);
    expect(result[0].course_name).toBe('Direito');
  });
});

describe('ProfileAPI.academic.create', () => {
  it('faz POST /accounts/me/academic/ com dados da formação', async () => {
    const newFormation = {
      id: 'af-003',
      level: 'Mestrado',
      course_name: 'Direito Público',
      status: 'em_andamento',
      institution: 'USP',
      modality: 'presencial',
    };
    mockOk(newFormation, 201);
    const result = await ProfileAPI.academic.create({
      level: 'Mestrado',
      course_name: 'Direito Público',
      institution: 'USP',
      status: 'em_andamento' as any,
      modality: 'presencial' as any,
    });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/academic/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.course_name).toBe('Direito Público');
    expect(body.institution).toBe('USP');
    expect(result.id).toBe('af-003');
  });
});

describe('ProfileAPI.academic.update', () => {
  it('faz PATCH /accounts/me/academic/:id/', async () => {
    mockOk({
      id: 'af-001',
      level: 'Bacharelado',
      course_name: 'Direito',
      status: 'concluido',
      end_date: '2019-12-01',
    });
    await ProfileAPI.academic.update('af-001', { end_date: '2019-12-01' });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/academic/af-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.end_date).toBe('2019-12-01');
  });
});

describe('ProfileAPI.academic.delete', () => {
  it('faz DELETE /accounts/me/academic/:id/', async () => {
    mockOk(null, 204);
    await ProfileAPI.academic.delete('af-002');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/academic/af-002/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── certifications ───────────────────────────────────────────────────────────

describe('ProfileAPI.certifications.list', () => {
  it('faz GET /accounts/me/certifications/', async () => {
    mockOk([
      { id: 'cert-001', name: 'OAB', issuing_institution: 'OAB', obtained_date: '2020-03-15' },
    ]);
    const result = await ProfileAPI.certifications.list();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/certifications/');
    expect(result[0].name).toBe('OAB');
  });
});

describe('ProfileAPI.certifications.create', () => {
  it('faz POST /accounts/me/certifications/', async () => {
    mockOk(
      {
        id: 'cert-002',
        name: 'AWS Solutions Architect',
        issuing_institution: 'Amazon',
        obtained_date: '2024-01-10',
        expiry_date: '2027-01-10',
        is_active: true,
      },
      201,
    );
    await ProfileAPI.certifications.create({
      name: 'AWS Solutions Architect',
      issuing_institution: 'Amazon',
      obtained_date: '2024-01-10',
    });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/certifications/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
  });
});

describe('ProfileAPI.certifications.update', () => {
  it('faz PATCH /accounts/me/certifications/:id/', async () => {
    mockOk({
      id: 'cert-001',
      name: 'OAB',
      issuing_institution: 'OAB',
      obtained_date: '2020-03-15',
      is_active: false,
    });
    await ProfileAPI.certifications.update('cert-001', { is_active: false });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/certifications/cert-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
  });
});

describe('ProfileAPI.certifications.delete', () => {
  it('faz DELETE /accounts/me/certifications/:id/', async () => {
    mockOk(null, 204);
    await ProfileAPI.certifications.delete('cert-001');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/certifications/cert-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── languages ────────────────────────────────────────────────────────────────

describe('ProfileAPI.languages.list', () => {
  it('faz GET /accounts/me/languages/', async () => {
    mockOk([
      {
        id: 'lng-001',
        language: 'Inglês',
        reading_level: 'avancado',
        writing_level: 'intermediario',
        speaking_level: 'intermediario',
      },
    ]);
    const result = await ProfileAPI.languages.list();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/languages/');
    expect(result[0].language).toBe('Inglês');
  });
});

describe('ProfileAPI.languages.create', () => {
  it('faz POST /accounts/me/languages/ com níveis', async () => {
    mockOk(
      {
        id: 'lng-003',
        language: 'Francês',
        reading_level: 'basico',
        writing_level: 'basico',
        speaking_level: 'basico',
      },
      201,
    );
    await ProfileAPI.languages.create({
      language: 'Francês',
      reading_level: 'basico' as any,
      writing_level: 'basico' as any,
      speaking_level: 'basico' as any,
    });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/languages/');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.language).toBe('Francês');
    expect(body.reading_level).toBe('basico');
  });
});

describe('ProfileAPI.languages.update', () => {
  it('faz PATCH /accounts/me/languages/:id/', async () => {
    mockOk({
      id: 'lng-001',
      language: 'Inglês',
      reading_level: 'fluente',
      writing_level: 'avancado',
      speaking_level: 'avancado',
    });
    await ProfileAPI.languages.update('lng-001', { reading_level: 'fluente' as any });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/languages/lng-001/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
  });
});

describe('ProfileAPI.languages.delete', () => {
  it('faz DELETE /accounts/me/languages/:id/', async () => {
    mockOk(null, 204);
    await ProfileAPI.languages.delete('lng-002');
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/languages/lng-002/');
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });
});

// ─── professional ─────────────────────────────────────────────────────────────

describe('ProfileAPI.professional.get', () => {
  it('faz GET /accounts/me/professional/', async () => {
    mockOk({ main_area: 'Direito', current_position: 'Analista', years_experience: 5 });
    const result = await ProfileAPI.professional.get();
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/professional/');
    expect(result.current_position).toBe('Analista');
    expect(result.years_experience).toBe(5);
  });
});

describe('ProfileAPI.professional.create', () => {
  it('faz POST /accounts/me/professional/', async () => {
    mockOk({ main_area: 'Tecnologia', current_position: 'Dev', years_experience: 3 }, 201);
    await ProfileAPI.professional.create({
      main_area: 'Tecnologia',
      current_position: 'Dev',
      years_experience: 3,
    });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/professional/');
    expect(mockFetch.mock.calls[0][1].method).toBe('POST');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.main_area).toBe('Tecnologia');
    expect(body.years_experience).toBe(3);
  });
});

describe('ProfileAPI.professional.update', () => {
  it('faz PATCH /accounts/me/professional/', async () => {
    mockOk({ main_area: 'Direito', current_position: 'Juiz', years_experience: 10 });
    await ProfileAPI.professional.update({ current_position: 'Juiz', years_experience: 10 });
    expect(mockFetch.mock.calls[0][0]).toContain('/accounts/me/professional/');
    expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.current_position).toBe('Juiz');
    expect(body.years_experience).toBe(10);
  });
});

// ─── erro handling ────────────────────────────────────────────────────────────

describe('ProfileAPI — erros', () => {
  it('lança ApiError ao atualizar perfil com dados inválidos (400)', async () => {
    mockFail({ detail: 'CPF inválido' }, 400);
    await expect(ProfileAPI.update({ cpf: '000' } as any)).rejects.toThrow('CPF inválido');
  });

  it('lança ApiError ao tentar criar formação sem campos obrigatórios (400)', async () => {
    mockFail({ detail: 'Nível é obrigatório' }, 400);
    await expect(ProfileAPI.academic.create({})).rejects.toThrow('Nível é obrigatório');
  });
});
