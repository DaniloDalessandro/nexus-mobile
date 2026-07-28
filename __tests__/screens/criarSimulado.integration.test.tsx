/**
 * Teste de integração — simula um usuário criando VÁRIOS simulados
 * pela interface real (tela app/(tabs)/simulados/criar.tsx).
 *
 * Monta CriarSimuladoScreen, preenche título/cargo/órgão/tempo/tentativas,
 * escolhe natureza, banca e disciplina via dropdown, adiciona a disciplina
 * e dispara o submit. Repete o fluxo para N simulados diferentes e valida
 * que cada payload enviado a SimuladosAPI.create tem os dados esperados.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ─── Mocks de módulos externos ───────────────────────────────────────────────
jest.mock('lucide-react-native', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ReactMock = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  const Stub = (props: any) =>
    ReactMock.createElement(View, {
      ...props,
      testID: props && props.testID ? props.testID : 'lucide-icon',
    });
  return new Proxy(
    {},
    {
      get: () => Stub,
    },
  );
});

jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetModal: () => null,
  BottomSheetScrollView: () => null,
}));

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

// Stub do sheet de IA para não carregar dependências nativas
jest.mock('@/components/quiz/CreateQuizWithAiSheet', () => ({
  CreateQuizWithAiSheet: () => null,
}));

// Mock do Toast para evitar carregar react-native-flash-message (ESM)
jest.mock('@/components/ui/Toast', () => ({
  toastSuccess: jest.fn(),
  toastError: jest.fn(),
  toastInfo: jest.fn(),
  showMessage: jest.fn(),
}));

const mockCreate = jest.fn();

jest.mock('@/api/simulados', () => ({
  SimuladosAPI: {
    create: (data: any) => mockCreate(data),
  },
}));

const mockNatures = jest.fn();
const mockBancas = jest.fn();
const mockDisciplines = jest.fn();

jest.mock('@/api/catalog', () => ({
  CatalogAPI: {
    natures: () => mockNatures(),
    bancas: () => mockBancas(),
    disciplines: () => mockDisciplines(),
  },
}));

// router mock (já mockado globalmente, mas reforçamos o replace)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const routerMock = require('expo-router').router;

// ─── Catálogo fake ───────────────────────────────────────────────────────────
const NATURES = [
  { id: 'nat-obj', name: 'Objetiva', color: '#4338ca', is_active: true },
  { id: 'nat-disc', name: 'Discursiva', color: '#0ea5e9', is_active: true },
];
const BANCAS = [
  { id: 'ban-fcc', name: 'Fundação Carlos Chagas', sigla: 'FCC' },
  { id: 'ban-cespe', name: 'Centro Brasileiro de Pesquisa', sigla: 'CESPE' },
];
const DISCIPLINES = [
  { id: 'dpt-1', name: 'Português', is_active: true },
  { id: 'dpt-2', name: 'Direito Administrativo', is_active: true },
  { id: 'dpt-3', name: 'Direito Constitucional', is_active: true },
  { id: 'dpt-4', name: 'Informática', is_active: true },
  { id: 'dpt-5', name: 'Raciocínio Lógico', is_active: true },
];

function setupCatalog() {
  mockNatures.mockResolvedValue(NATURES);
  mockBancas.mockResolvedValue(BANCAS);
  mockDisciplines.mockResolvedValue(DISCIPLINES);
}

// ─── Helper de render ─────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-require-imports
const CriarSimuladoScreen = require('../../app/(tabs)/simulados/criar').default;

async function renderScreen() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0, gcTime: 0 } },
  });
  return await render(
    <QueryClientProvider client={qc}>
      <CriarSimuladoScreen />
    </QueryClientProvider>,
  );
}

// Ordem dos AppInput (paper-text-input) na tela:
// 0 título | 1 cargo | 2 órgão | 3 tempo | 4 tentativas | 5 qtd. questões
// Nova ordem dos AppInput (paper-text-input) com campos adicionados ao form:
// 0 titulo | 1 descricao | 2 cargo | 3 orgao | 4 edital | 5 tempo | 6 tentativas
// 7 max_participantes | 8 vagas imediatas | 9 vagas reserva | 10 qtd.questoes
// Ordem dos Dropdown (testID 'dropdown'):
// 0 natureza | 1 banca | 2 estado (localidade) | 3 disciplina

async function preencherESubmeter(
  utils: Awaited<ReturnType<typeof render>>,
  dados: { titulo: string; cargo: string; orgao: string; tempo: string; tentativas: string },
) {
  const inputs = utils.getAllByTestId('paper-text-input');
  const dropdowns = utils.getAllByTestId('dropdown');

  await fireEvent.changeText(inputs[0], dados.titulo); // [0] titulo
  await fireEvent.changeText(inputs[2], dados.cargo); // [2] cargo (descricao esta no [1])
  await fireEvent.changeText(inputs[3], dados.orgao); // [3] orgao
  await fireEvent.changeText(inputs[5], dados.tempo); // [5] tempo (edital esta no [4])
  await fireEvent.changeText(inputs[6], dados.tentativas); // [6] tentativas

  // Natureza (primeira opção = 'Objetiva')
  await fireEvent.press(dropdowns[0]);
  // Banca (primeira opção = FCC)
  await fireEvent.press(dropdowns[1]);
  // Disciplina (primeira opção = Português) — índice 3 (estado está no [2])
  await fireEvent.press(dropdowns[3]);

  // Adicionar disciplina (+)
  await fireEvent.press(utils.getByLabelText('Adicionar disciplina'));

  // Submit
  await fireEvent.press(utils.getByTestId('paper-button'));
}

// ─── Suíte ────────────────────────────────────────────────────────────────────

describe('CriarSimuladoScreen — usuário cria vários simulados via interface', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupCatalog();
    // mockCreate resolve um quiz fake distinto por chamada
    mockCreate.mockImplementation((data: any) =>
      Promise.resolve({
        id: `quiz-${data.title.slice(0, 3).toLowerCase().replace(/\s/g, '')}`,
        title: data.title,
        status: 'draft',
        disciplines: data.disciplines,
      }),
    );
  });

  const SIMULADOS = [
    {
      titulo: 'Simulado TRT-2 2025 — Analista Judiciário',
      cargo: 'Analista',
      orgao: 'TRT-2',
      tempo: '180',
      tentativas: '3',
    },
    {
      titulo: 'Simulado PF — Agente Federal',
      cargo: 'Agente',
      orgao: 'Polícia Federal',
      tempo: '240',
      tentativas: '2',
    },
    {
      titulo: 'Simulado TRE-SP — Técnico Judiciário',
      cargo: 'Técnico',
      orgao: 'TRE-SP',
      tempo: '120',
      tentativas: '5',
    },
    {
      titulo: 'Simulado Polícia Civil SP — Escrivão',
      cargo: 'Escrivão',
      orgao: 'PC-SP',
      tempo: '200',
      tentativas: '1',
    },
    {
      titulo: 'Simulado Banco do Brasil — Escriturário',
      cargo: 'Escriturário',
      orgao: 'BB',
      tempo: '90',
      tentativas: '4',
    },
  ];

  it.each(SIMULADOS)('cria o simulado: $titulo', async (dados) => {
    const utils = await renderScreen();
    await preencherESubmeter(utils, dados);

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: dados.titulo,
        cargo: dados.cargo,
        orgao: dados.orgao,
        visibility: 'public',
        is_indeterminate: true,
        time_limit_minutes: Number(dados.tempo),
        allowed_attempts: Number(dados.tentativas),
        scoring_mode: 'standard',
        localities: [],
      }),
    );

    // disciplina adicionada como primeira do catálogo (Português)
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        disciplines: expect.arrayContaining([
          expect.objectContaining({ discipline_id: DISCIPLINES[0].id, question_count: 10 }),
        ]),
      }),
    );

    // natureza selecionada = primeira (Objetiva)
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ nature: NATURES[0].id, banca: BANCAS[0].id }),
    );

    // navega para a tela de informações do quiz criado
    await waitFor(() => expect(routerMock.replace).toHaveBeenCalled());
    const navArg = routerMock.replace.mock.calls[0][0] as string;
    expect(navArg).toContain(`/simulados/`);
    expect(navArg).toContain(`/informacoes`);
  });

  it('bloqueia submit com formulário vazio (não chama create)', async () => {
    const utils = await renderScreen();
    await fireEvent.press(utils.getByTestId('paper-button'));
    await waitFor(() => expect(mockCreate).not.toHaveBeenCalled());
  });
});
