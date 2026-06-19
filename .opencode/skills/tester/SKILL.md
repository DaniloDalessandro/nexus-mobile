---
name: tester
description: Use quando o usuário pedir para criar testes, escrever testes, testar código, configurar Jest/Vitest/Testing Library, escrever testes unitários/integração/componente/E2E, mockar dependências React Native, rodar testes, cobrir cenários, validar fluxo, TDD, ou pedir para testar uma feature/tela/componente do projeto Telmi/Quizzical Brain Builder. Use também quando o usuário mencionar "testes do sprint X", checklist de testes manuais do MOBILE_SPEC.md, Detox, Maestro, snapshot, coverage, ou relatar bug/falha encontrada em teste. Guia setup de testes automatizados (que ainda não existem no projeto) e roteiros de teste manuais canônicos do spec.
---

# Testes no Quizzical Brain Builder

Cria e executa testes no app React Native/Expo. O projeto **ainda não tem
testes automatizados configurados** (sem jest.config, sem script `test`).
Esta skill cobre tanto o setup do zero quanto a escrita de testes unitários,
de integração, de componente, E2E e roteiros de teste manuais (formato
canônico do `MOBILE_SPEC.md` ao fim de cada sprint).

## Quando acionar

- O usuário pede: "escreve testes", "cria teste", "testa isso", "cobertura",
  "coverage", "TDD", "configura Jest", "configura Testing Library", "mocka
  X", "roda os testes", "testa a tela/componente/hook/util".
- O usuário menciona: Jest, Vitest, @testing-library/react-native, jest-expo,
  Detox, Maestro, snapshot, `__tests__`, `.test.ts`, `.spec.ts`, mock, spy,
  coverage, E2E.
- O usuário pede roteiro/checklist de teste manual de uma sprint
  ("testes do sprint 5", "validar fluxo de participação").
- O usuário relata bug encontrado em teste e quer formalizar.
- NÃO use para: corrigir bug de feature (`fix-bug`), criar UI (`ui-ux`),
  build/deploy (`mobile-dev`), auditoria de segurança (`security`). Esta
  skill foca em **verificar comportamento via testes**.

## Fontes de verdade (leia antes de escrever teste)

- `MOBILE_SPEC.md` — seções `### Testes do Sprint X` (linhas 1143, 1423,
  1683, 1852, 2044, 2187, 2374, 2533, 2636, 2775): checklists manuais
  canônicos por sprint. Use como base para roteiros de teste manuais e
  para saber quais fluxos são críticos.
- `MOBILE_SPEC.md` §17 — Referência de Endpoints (para montar mocks de API
  com payloads realistas).
- `MOBILE_SPEC.md` §18 — Modelos de Dados (shapes esperados nos mocks).
- `package.json` — scripts disponíveis: `tsc`=`tsc --noEmit`,
  `lint`=`eslint .`. **Não há `test`** ainda — esta skill adiciona.
- Código real sob teste: sempre `read` o arquivo antes de escrever teste.
  Teste comportamento real, não imaginado.

## Estado atual do projeto (importante)

- ❌ Sem `jest.config.js` / `vitest.config.*` na raiz.
- ❌ Sem script `test` no `package.json`.
- ❌ Sem `__tests__/` em `src/` ou `app/`.
- ✅ `npm run tsc` e `npm run lint` existem e são gates obrigatórios.
- ✅ Stack: Expo SDK 52, RN 0.76, TS strict, NativeWind v4, Zustand,
  React Query, react-hook-form + zod, @react-native-cookies/cookies
  (nativo), FlashList, Reanimated, expo-notifications, expo-linking, MMKV.

**Antes de escrever o primeiro teste automatizado**, confirme com o
usuário se ele quer configurar o setup (instalar deps + criar config). Se
sim, siga o setup abaixo. Se ele só quiser roteiro manual, pule para a
seção "Testes manuais".

## Setup de testes automatizados (do zero)

Stack recomendada para este projeto: **Jest + jest-expo +
@testing-library/react-native**. É o padrão do ecossistema Expo, com
preset que já configura transformers para TS/JSX, NativeWind e modules
nativos.

### 1. Instalar deps

```powershell
npx expo install jest-expo jest @testing-library/react-native @testing-library/jest-native @types/jest -- --save-dev
```

Se `npx expo install` não resolver `@testing-library/jest-native` (não é
do universo Expo), complementar:

```powershell
npm install --save-dev @testing-library/jest-native @types/jest
```

### 2. `jest.config.js` (raiz)

```js
module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?|@expo-google-fonts|react-navigation|@react-navigation/.*|@unimodules.*|unimodules|sentry-expo|native-base|nativewind|@shopify/flash-list|@gorhom/bottom-sheet|react-native-mmkv|react-native-reanimated|react-native-gesture-handler|react-native-screens|react-native-svg|lucide-react-native|react-native-flash-message|@react-native-cookies|@tanstack/react-query|zustand|date-fns|react-hook-form|@hookform|zod|clsx|tailwind-merge))',
  ],
  setupFiles: ['./jest.setup.ts'],
  setupFilesAfterEach: ['@testing-library/jest-native/extend-expect'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.css$': '<rootDir>/__mocks__/styleMock.js',
  },
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/.expo/'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
  ],
};
```

> `transformIgnorePatterns` é longo porque muitas libs RN não são
> CommonJS — precisam ser transformadas pelo Babel do Jest. Ajuste conforme
> novos erros "SyntaxError: unexpected token export/import".

### 3. `jest.setup.ts` (raiz)

Mocks globais para modules nativos/Expo que quebram em ambiente Node:

```ts
import 'react-native-gesture-handler/jestSetup';

// NativeWind — classes viram string vazia/identity
jest.mock('nativewind', () => ({
  styled: (Comp: any) => Comp,
  useColorScheme: () => ({ colorScheme: 'light', setColorScheme: jest.fn() }),
}));

// Reanimated — desabilitar worklets
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);
jest.mock('react-native-reanimated/lib/common', () =>
  require('react-native-reanimated/mock/common'),
);

// Cookies — mockar CookieManager
jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn().mockResolvedValue({}),
  setFromResponse: jest.fn().mockResolvedValue(true),
  clearAll: jest.fn().mockResolvedValue(true),
}));

// MMKV
jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  return {
    MMKV: class {
      getString = (k: string) => store.get(k) ?? undefined;
      set = (k: string, v: string) => void store.set(k, v);
      delete = (k: string) => void store.delete(k);
      clearAll = () => store.clear();
    },
  };
});

// expo modules básicos
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('expo-linking', () => ({
  parse: jest.fn((url: string) => ({ hostname: '', path: '', queryParams: {} })),
  getInitialURL: jest.fn().mockResolvedValue(null),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  createURL: jest.fn(),
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getExpoPushTokenAsync: jest.fn().mockResolvedValue({ data: 'ExponentPushToken[test]' }),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  setNotificationChannelAsync: jest.fn().mockResolvedValue({}),
  AndroidImportance: { MAX: 5 },
}));
jest.mock('expo-image', () => ({ Image: 'Image' }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
  Link: 'Link',
  Stack: { Screen: 'Screen' },
  Tabs: { Screen: 'Screen' },
  Redirect: 'Redirect',
}));

// react-native-flash-message
jest.mock('react-native-flash-message', () => ({
  showMessage: jest.fn(),
  FlashMessage: 'FlashMessage',
}));

// Safe area
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaProvider: ({ children }: any) => children,
  SafeAreaView: 'SafeAreaView',
}));

// Silence console.warn de Reanimated/Animated
const originalWarn = console.warn;
console.warn = (...args: any[]) => {
  const msg = args.join(' ');
  if (msg.includes('Reanimated') || msg.includes('Animated: `useNativeDriver`')) return;
  originalWarn(...args);
};
```

### 4. Script no `package.json`

```json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage",
  "test:ci": "jest --ci --coverage --maxWorkers=50%"
}
```

### 5. Validar setup

```powershell
npm test -- --listTests
```
Deve listar 0 testes sem erro. Se erro de transform, adicionar a lib em
`transformIgnorePatterns`.

## Onde colocar testes / convenções

- **Unit (utils, validation, schemas, formatadores)**: `src/utils/__tests__/cn.test.ts`, `validation.test.ts`, `date.test.ts`, `format.test.ts`.
- **Stores Zustand**: `src/store/__tests__/authStore.test.ts`, `themeStore.test.ts`, `notificationStore.test.ts`.
- **API adapters**: `src/api/__tests__/simulados.test.ts`, `auth.test.ts`, `client.test.ts` (mockar `fetch` global).
- **Hooks**: `src/hooks/__tests__/useAuth.test.ts`, `useColorScheme.test.ts`, `useDebounce.test.ts`.
- **Componentes UI**: `src/components/ui/__tests__/Button.test.tsx`, `Input.test.tsx`, `Card.test.tsx`, `Badge.test.tsx`, `EmptyState.test.tsx`, `BottomSheet.test.tsx`.
- **Componentes de domínio**: `src/components/quiz/__tests__/QuizCard.test.tsx`, etc.
- **Telas**: `app/__tests__/login.test.tsx`, `participar.test.tsx` (mockar query/mutation + providers).
- **E2E (Maestro)**: `.maestro/flows/*.yaml` (ver seção E2E).

Convenções:
- Arquivo: `<Nome>.test.tsx` (componente/tela) ou `<nome>.test.ts` (lógica).
- Co-localizar em pasta `__tests__/` ao lado do código, espelhando estrutura.
- Imports via alias `@/...` (mesmo que código de produção).
- Um `describe` por arquivo; múltiplos `it`/`test` por comportamento.

## Tipos de teste por camada

### 1. Unit — lógica pura (prioridade máxima)

São as funções em `src/utils/` e schemas em `src/utils/validation.ts`.
Não dependem de RN, não precisam de mock. São o retorno mais rápido.

```ts
// src/utils/__tests__/validation.test.ts
import { loginSchema, registerSchema, cpfSchema } from '@/utils/validation';

describe('loginSchema', () => {
  it('aceita email + senha válidos', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '123' }).success).toBe(true);
  });
  it('rejeita email inválido', () => {
    expect(loginSchema.safeParse({ email: 'x', password: '1' }).success).toBe(false);
  });
  it('rejeita senha vazia', () => {
    const r = loginSchema.safeParse({ email: 'a@b.com', password: '' });
    expect(r.success).toBe(false);
  });
});

describe('cpfSchema', () => {
  it('aceita CPF com máscara', () => {
    expect(cpfSchema.safeParse('123.456.789-09').success).toBe(true);
  });
  it('rejeita CPF curto', () => {
    expect(cpfSchema.safeParse('123').success).toBe(false);
  });
});
```

### 2. Stores Zustand

Testar actions e transições de estado. Resetar store entre testes.

```ts
// src/store/__tests__/authStore.test.ts
import { useAuthStore } from '@/store/authStore';

beforeEach(() => {
  useAuthStore.setState({ user: null, profile: null, roles: [], isLoading: false });
});

describe('authStore', () => {
  it('setAuth define user, profile, roles e isLoading=false', () => {
    useAuthStore.getState().setAuth(
      { id: '1', email: 'a@b.com', username: 'a@b.com' },
      { id: '1', first_name: 'A' } as any,
      ['participant'],
    );
    const s = useAuthStore.getState();
    expect(s.user?.email).toBe('a@b.com');
    expect(s.roles).toEqual(['participant']);
    expect(s.isLoading).toBe(false);
  });

  it('clearAuth zera estado', async () => {
    useAuthStore.getState().setAuth({ id: '1' } as any, {} as any, ['admin']);
    await useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
```

### 3. API adapters — mockar `fetch`

`src/api/client.ts` usa `fetch` + `CookieManager`. Em testes, mockar
`global.fetch` e `@react-native-cookies/cookies` (já em jest.setup).

```ts
// src/api/__tests__/simulados.test.ts
import { SimuladosAPI } from '@/api/simulados';

beforeEach(() => { (global.fetch as jest.Mock).mockReset(); });

describe('SimuladosAPI', () => {
  it('list chama GET /simulados/', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => [{ id: '1', title: 'Q1' }],
      text: async () => JSON.stringify([{ id: '1', title: 'Q1' }]),
    });
    const result = await SimuladosAPI.list();
    expect(result[0].id).toBe('1');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/simulados/'),
      expect.objectContaining({}),
    );
  });

  it('create envia POST com body JSON', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true, status: 201, headers: { get: () => null },
      text: async () => JSON.stringify({ id: '1' }),
    });
    await SimuladosAPI.create({ title: 'Novo' } as any);
    const [, opts] = (global.fetch as jest.Mock).mock.calls[0];
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body).title).toBe('Novo');
  });

  it('propaga ApiError em !ok', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false, status: 404, headers: { get: () => null },
      json: async () => ({ detail: 'Não encontrado' }),
    });
    await expect(SimuladosAPI.detail('999')).rejects.toMatchObject({
      name: 'ApiError', status: 404, message: 'Não encontrado',
    });
  });
});
```

### 4. Componentes UI — Testing Library

Testar comportamento e acessibilidade, não implementação. Renderizar,
interagir via `fireEvent`/`userEvent`, afirmar em `getByRole`/`getByText`.

```tsx
// src/components/ui/__tests__/Button.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@/components/ui/Button';

describe('Button', () => {
  it('renderiza texto children', () => {
    const { getByText } = render(<Button>Salvar</Button>);
    expect(getByText('Salvar')).toBeTruthy();
  });

  it('chama onPress ao tocar', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<Button onPress={onPress}>OK</Button>);
    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('não chama onPress quando disabled', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<Button disabled onPress={onPress}>X</Button>);
    fireEvent.press(getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('mostra ActivityIndicator quando loading', () => {
    const { queryByRole } = render(<Button loading>X</Button>);
    // ActivityIndicator não tem role por padrão; testar pela props
    expect(getByRole('button').props.accessibilityState.disabled).toBe(true);
  });
});
```

### 5. Hooks

`renderHook` de `@testing-library/react-native`. Para hooks com Zustand,
resetar store antes.

```ts
// src/hooks/__tests__/useAuth.test.ts
import { renderHook } from '@testing-library/react-native';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';

beforeEach(() => {
  useAuthStore.setState({ user: null, profile: null, roles: [] });
});

it('isAdmin true quando roles inclui admin', () => {
  useAuthStore.setState({ roles: ['admin'] });
  const { result } = renderHook(() => useAuth());
  expect(result.current.isAdmin).toBe(true);
  expect(result.current.isCreator).toBe(true);
});

it('isCreator true para creator OU admin', () => {
  useAuthStore.setState({ roles: ['creator'] });
  expect(renderHook(() => useAuth()).result.current.isCreator).toBe(true);
});
```

### 6. Telas — mockar providers + queries

Telas usam `expo-router`, React Query, auth store. Envelopar em providers
no render. Mockar `apiRequest` para evitar `fetch` real.

```tsx
// app/__tests__/login.test.tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginScreen from '../(auth)/login';

jest.mock('@/api/client', () => ({
  apiRequest: jest.fn(),
  ApiError: class extends Error { constructor(public status: number, m: string) { super(m); } },
}));
jest.mock('@/store/authStore', () => ({
  useAuthStore: () => ({ loadMe: jest.fn() }),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
};

it('mostra erro para credenciais inválidas', async () => {
  const { apiRequest } = require('@/api/client');
  apiRequest.mockRejectedValueOnce(Object.assign(new Error('Credenciais inválidas'), { status: 401 }));
  const { getByPlaceholderText, getByText } = renderWithProviders(<LoginScreen />);
  fireEvent.changeText(getByPlaceholderText(/e-mail/i), 'a@b.com');
  fireEvent.changeText(getByPlaceholderText(/senha/i), 'wrong');
  fireEvent.press(getByText(/entrar/i));
  await waitFor(() => {
    expect(getByText(/credenciais inválidas/i)).toBeTruthy();
  });
});
```

## Catálogo de mocks específicos do projeto

Todos já cobertos em `jest.setup.ts` (raiz). Referência rápida para quando
um teste precisar sobrescrever:

| Módulo | Por que mockar | Mock padrão |
|--------|----------------|-------------|
| `@react-native-cookies/cookies` | Nativo, sem impl em Node | `get/setFromResponse/clearAll` = jest.fn resolved |
| `react-native-mmkv` | Nativo (keychain-like) | Map em memória |
| `react-native-reanimated` | Worklets não rodam em Jest | `react-native-reanimated/mock` |
| `react-native-gesture-handler` | Nativo | `jestSetup` do próprio |
| `nativewind` | Classes não processam em Jest | `styled` = identity, `useColorScheme` mock |
| `expo-secure-store` | Nativo | async jest.fns |
| `expo-notifications` | Nativo + handlers | jest.fns no-op |
| `expo-linking` | Nativo | `parse/getInitialURL/addEventListener` mock |
| `expo-image` | Nativo | string component |
| `expo-router` | Tem router global | `router.push/replace/back` = jest.fn, `useLocalSearchParams` = () => ({}) |
| `react-native-flash-message` | UI global | `showMessage` = jest.fn |
| `react-native-safe-area-context` | Nativo | insets zerados |
| `@shopify/flash-list` | Virtualização | Opcional: mock para `FlashList` renderizar children direto |
| `@gorhom/bottom-sheet` | Gesture/reanimated | Mock `BottomSheetModal` como View |
| `lucide-react-native` | SVG | Mock genérico: `'Icon'` ou jest.fn por ícone |

Para `lucide`, se um teste precisar encontrar ícone por name:

```ts
jest.mock('lucide-react-native', () => new Proxy({}, {
  get: (_, name) => () => null, // cada ícone vira componente null
}));
```

## Testes manuais (canônico do spec)

O `MOBILE_SPEC.md` define checklists de teste manuais ao fim de cada
sprint. Quando o usuário pedir "teste do sprint X" ou "validar fluxo Y",
gere um roteiro seguindo o formato do spec:

1. **Leia** a seção `### Testes do Sprint X` correspondente no spec.
2. **Adapte** à feature específica se o usuário pediu um subfluxo.
3. **Entregue** no formato:

```
## Roteiro de teste manual — <Sprint/feature>

### Pré-condições
- Backend rodando em http://localhost:8001
- Dev client instalado (expo run:android)
- Conta de teste: <email>/<senha> (ou criar nova)

### Passos
1. <ação concreta no app>
2. ...
N. <última verificação>

### Resultado esperado
- <o que deve acontecer em cada passo>

### Erros comuns
| Sintoma | Causa provável | Solução |
|---------|----------------|---------|
| ... | ... | ... |
```

### Checklists resumidos por sprint (referência)

- **Sprint 1**: loading → redirect login, tema claro/escuro, sem crash, `tsc --noEmit` ok, NativeWind aplicando.
- **Sprint 2**: login ok/errado, registro, forgot/reset, logout, sessão persiste, redirect de rota protegida, deep link reset-password.
- **Sprint 3**: dashboard KPIs, header custom, notificações (swipe, marcar lidas), perfil, configurações (tema/notif).
- **Sprint 4**: meus simulados, descoberta pública, QuizCard, QuizActionsSheet, informações, incorporar/remover.
- **Sprint 5**: confirmar participação, questões renderizam, POST /answer, timer regressivo, auto-finalizar, finalizar manual, resultado, gabarito (cores), ranking, feedback IA, sair com dialog.
- **Sprint 6**: criar manualmente (wizard 4 etapas), editar, gerenciar convites, convites recebidos, compartilhar.
- **Sprint 7**: criar com IA, upload multipart, progresso streaming, importar questões IA, feedback.
- **Sprint 8**: dashboard admin, CRUD disciplinas/tipos/perguntas/tags/bancas/usuarios, avisos broadcast.
- **Sprint 9**: editar perfil, formações, certificações, idiomas, perfil profissional, alterar senha.
- **Sprint 10**: push (foreground/background/fechado), deep links, offline (banner + cache), reconnect revalida, FlashList 1000+ itens, VoiceOver, build iOS/Android, APK físico.

Use sempre o spec como fonte canônica — não invente passos que
contradigam o documento.

## E2E — Maestro (recomendado para este projeto)

**Por que Maestro e não Detox**: Detox exige prebuild nativo, config
complexa de build, e trava com dev client. Maestro é YAML-based, roda
contra APK/IPA já buildado (dev client ou release), sem mudar código.
Ideal para este projeto que já usa EAS.

### Setup

```powershell
# Instalar Maestro CLI (macOS/Linux/Windows via WSL recomendado)
curl -Ls "https://get.maestro.mobile.dev" | bash
# Ou baixar release: https://github.com/mobile-dev-inc/maestro/releases
```

### Estrutura

```
.maestro/
├── flows/
│   ├── login.yaml
│   ├── participar-prova.yaml
│   └── criar-simulado.yaml
└── config.yaml
```

### Exemplo de flow

```yaml
# .maestro/flows/login.yaml
appId: com.quizzical.brainbuilder
---
- launchApp:
    appId: com.quizzical.brainbuilder
    clearState: true
- assertVisible: "Entrar"
- tapOn:
    text: "E-mail"
- inputText: "teste@exemplo.com"
- tapOn:
    text: "Senha"
- inputText: "senha123"
- tapOn: "Entrar"
- assertVisible: "Início"
```

### Rodar

```powershell
maestro test .maestro/flows/login.yaml
maestro test .maestro/flows/   # roda todos
```

Maestro interage via accessibility labels e texto — por isso a
acessibilidade exigida pela skill `ui-ux` é essencial aqui.

### Quando usar E2E
- Fluxos críticos: login → dashboard, participar prova completa,
  criar simulado, admin CRUD.
- Antes de release: rodar suite completa em APK de preview/production.
- Não para cada PR — lentos. Para PRs, usar testes Jest.

## Gates de qualidade ( rode sempre após mexer em código )

```powershell
npm run tsc            # typecheck
npm run lint           # eslint
npm test               # jest (após setup)
npm run test:coverage  # cobertura (meta inicial: 40% em src/utils, src/api)
```

Ao terminar uma feature/fix, rodar os três (em paralelo se independente).
Se qualquer um falhar por causa da sua mudança, corrija antes de
finalizar. Não entregue com testes pulando (`it.skip`) sem justificar.

## Cobertura — metas realistas

- **src/utils/**: 90%+ (lógica pura, fácil de testar, alto retorno).
- **src/api/**: 80%+ (adapters com fetch mock; ramificar erros).
- **src/store/**: 80%+ (actions Zustand).
- **src/hooks/**: 70%+ (alguns dependem de RN difícil de mockar).
- **src/components/ui/**: 60%+ (render + onPress + disabled).
- **src/components/<dominio>/**: 40%+ (componentes de domínio, mais lentos).
- **app/**: 30%+ (telas críticas; não perseguir 100% — E2E cobre melhor).

Não bloquear PR por cobertura de telas — telas são melhor cobertas por
E2E (Maestro). Focar cobertura em lógica.

## Relatório de bug/falha encontrada em teste

Quando um teste falha ou um bug é encontrado em roteiro manual, formalize:

```
## Bug: <título curto>

**Ambiente**
- App: <versão do app.json>
- Device/emulador: <modelo + OS>
- Backend: <URL + status>
- Build: dev client | preview | production

**Reprodução**
1. <passo>
2. <passo>
3. <resultado atual — o que aconteceu>

**Resultado esperado**
<o que deveria acontecer, citando spec §X se aplicável>

**Evidências**
- Stacktrace: <colar>
- Screenshot: <se aplicável>

**Severidade**
🔴 Crítico | 🟠 Alto | 🟡 Médio | 🔵 Baixo

**Arquivo suspeito**
<arquivo:linha — se identificável>
```

Repasse para a skill `fix-bug` se o usuário quiser corrigir.

## Fluxo ao criar testes

1. **Leia** o arquivo sob teste com `read`. Não teste de memória.
2. **Identifique** camada (unit/store/api/component/hook/tela) e localize
   testes irmãos com `glob` para seguir padrão.
3. **Se primeiro teste automatizado do projeto**: confirme setup com
   usuário, instale deps, crie `jest.config.js` + `jest.setup.ts`, adicione
   script `test`. Valide com `npm test -- --listTests`.
4. **Escreva** testes no caminho correto (`__tests__/` co-localizado).
5. **Rode** `npm test -- <arquivo>` para validar. Depois `npm run tsc` e
   `npm run lint` para garantir que tudo verde.
6. **Relate**: quantos testes, o que cobrem, cobertura se pedida.

## Anti-padrões de teste

- ❌ Testar detalhes de implementação (estado interno, métodos privados,
  chamar `setState` direto). Teste comportamento via input/output.
- ❌ Snapshot testing de componentes grandes — quebra a cada mudança de
  estilo sem valor real. Usar só para output serializado estável
  (ex.: formatadores de data/string).
- ❌ Mockar tudo até o teste não testar nada. Mockar fronteiras (fetch,
  módulos nativos), não lógica interna.
- ❌ Esquecer `beforeEach` para resetar stores Zustand / mocks entre
  testes → vazamento de estado, testes flakes.
- ❌ Usar `any` em tipos de teste para calar o TS. Tipar inputs.
- ❌ Testes dependentes de ordem (`test` sequenciais que dependem um do
  outro). Cada `it` deve ser isolado.
- ❌ Não limpar timers/promises pendentes. Usar `jest.useFakeTimers()` em
  testes com timer (ex.: `useDebounce`, `participar.tsx` countdown).
- ❌ Afirmar em `toBeTruthy()` para tudo. Preferir matchers específicos
  (`toBe(...)`, `toEqual(...)`, `toHaveTextContent`).
- ❌ Pular testes com `it.skip` sem comentar o motivo.
- ❌ Rodar `npm test` sem rodar `npm run tsc` — teste pode passar com
  tipo quebrado em runtime.
- ❌ Para E2E, não afirmar visibilidade antes de interagir (`tapOn` em
  elemento não renderizado = flake).
- ❌ Confundir teste manual com teste automatizado. Roteiro manual não
  vira `it()` — é entregue como checklist textual.

## Regras de ouro

- **Leia o spec antes de testar** — os checklists do sprint são a
  fonte canônica do que precisa funcionar.
- **Teste comportamento, não implementação.** Se refatorar e o teste
  quebra sem mudar comportamento, o teste está mal escrito.
- **Priorize lógica pura** (`src/utils/`, `src/store/`, `src/api/`) —
  retorno mais rápido, menos mock, maior cobertura por esforço.
- **Mocks são dívidas**: mocke só fronteiras externas (fetch, módulos
  nativos, expo modules). Mockar Zustand/React Query internos geralmente
  é erro.
- **Confirme o setup antes do primeiro teste automatizado.** Não
  instale deps sem perguntar se o usuário quer configurar Jest.
- **Roteiros manuais seguem o formato do spec**: passos numerados +
  resultado esperado + tabela de erros comuns. Não reinvente.
- **Para E2E, prefira Maestro** — combina com dev client + EAS, sem
  invadir build nativo como Detox.
- **Sempre rode `npm run tsc` + `npm run lint` + `npm test`** ao
  finalizar. Verde nos três é o gate.
- **Cobertura de telas não é meta alta** — foque E2E para fluxos
  críticos e unit/integration para lógica.
- **Não commit snapshots sem revisar** — snapshots são state, não teste.
- **Bug encontrado em teste vira relatório** (formato acima) e
  repassa para `fix-bug` se for corrigir.
