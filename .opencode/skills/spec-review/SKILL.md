---
name: spec-review
description: Use quando o usuário pedir revisão de código, code review, revisar PR, ou mencionar conformidade com o MOBILE_SPEC.md, padrões do projeto, qualidade de código React Native/Expo, Telmi ou Quizzical Brain Builder. Revisa arquivos do app/ e src/ contra a especificação e as convenções adotadas.
---

# Revisão de código conforme o MOBILE_SPEC.md

Revisa código do `app/` e `src/` verificando conformidade com `MOBILE_SPEC.md` e as
convenções já estabelecidas no projeto. Sempre emita um veredito claro: o que está
em conformidade, o que viola o spec, e a correção sugerida (com snippet enxuto).

## Quando acionar

- O usuário pede "revise isso", "code review", "está seguindo o spec?", "confere
  os padrões", aponta um arquivo/PR/diff para análise.
- O usuário menciona `MOBILE_SPEC.md`, "padrões do projeto", "Telmi",
  "Quizzical Brain Builder", "Brain Builder".
- NÃO use para tarefas de criação do zero ou debug de build — há skills próprias
  (gerar-componentes, debug-build). Use SOMENTE para revisão.

## Fluxo obrigatório

1. Leia a seção relevante de `MOBILE_SPEC.md` antes de opinar. As seções úteis:
   - `## 3. Identidade Visual` (cores, tipografia, raios, sombras)
   - `## 4. Arquitetura do Projeto` (estrutura de pastas, camadas)
   - `## 5. Autenticação e Segurança`
   - `## 6. API Client`
   - `## 17. Referência de Endpoints` (caminhos exatos da API)
   - `## 18. Modelos de Dados` (shapes esperados)
   - A sprint correspondente à feature (Sprint 2–10).
2. Leia o(s) arquivo(s) sob revisão com a tool `read`. Para diffs, rode
   `git diff` no Bash.
3. Rode a verificação estática quando houver código TypeScript/TSX:
   - Typecheck: `npm run tsc` (alias para `tsc --noEmit`)
   - Lint: `npm run lint` (alias para `eslint .`)
   Reporte erros/avisões relevantes ao arquivo revisado.
4. Cruze cada item do checklist abaixo e produza o relatório.

## Checklist de conformidade

### Arquitetura e estrutura
- Telas vivem sob `app/` seguindo o file-based routing do Expo Router
  (`_layout.tsx`, grupos `(auth)`, `(tabs)`, rotas dinâmicas `[id]`).
- Lógica/UI reutilizável em `src/` — nunca importe de `app/` para `src/`.
- Imports usam o alias `@/*` → `./src/*` (ex.: `@/components/ui`, `@/utils/cn`).
- Sem novos arquivos em locais fora da árvore documentada em `MOBILE_SPEC.md`
  §4 sem justificativa.

### Camada de API (`src/api/`)
- Toda chamada HTTP passa por `apiRequest` / `apiStream` / `uploadMultipart`
  de `@/api/client`. Nunca use `fetch` direto, nem recrie handler de cookies.
- Erros chegam como `ApiError` (com `status` e `details`). Trate por status,
  não por string de mensagem.
- Caminhos começam com `/` (ex.: `/accounts/me/`, `/simulados/...`) — o
  `BASE_URL` já inclui `/api`. Confirme contra §17 do spec.
- Sem segredos/tokens hardcoded; o auth é cookie HttpOnly via `CookieManager`.

### Estado e dados
- Estado de servidor com `@tanstack/react-query` (cache, revalidação).
- Estado de cliente/UI com Zustand em `src/store/*Store.ts`, factories
  `create<T>((set, get) => ({...}))`.
- Sem duplicação: se já existe query para o dado, não rebuscar via Zustand.
- `useAuth()` é a fonte de `user`, `profile`, `roles`, `isAdmin`, `isCreator`,
  `isParticipant` — não ler o store diretamente fora de `src/hooks`.

### Estilo (NativeWind v4)
- Estilização via `className` + helper `cn()` de `@/utils/cn`. Sem
  `StyleSheet.create` para tokens já cobertos pelo Tailwind.
- Cores/tipografia/raios/sombras via `@/constants/{colors,typography,theme}.ts`
  e o hook `useColorScheme()` — confirme contra §3 do spec (paleta exata).
- Variantes de componentes via mapas `Record<Variante, string>` (padrão do
  `Button.tsx`), nunca condicionais encadeadas de className.

### Componentes UI
- Reutilizar `src/components/ui/*` (Button, Input, Card, Badge, Select,
  BottomSheet, EmptyState, etc.). Não recriar primitivas equivalentes.
- Sheets/modais via `@gorhom/bottom-sheet` (`BottomSheet`), não `Modal` solto.
- Listas longas com `@shopify/flash-list` — nunca `FlatList` para listas de
  dados. Confirme `estimatedItemSize` definido.
- Ícones via `lucide-react-native`.
- Toasts/alertas via `react-native-flash-message`.

### Tipagem
- TypeScript em modo strict. Sem `any` novo; quando inevitável, justifique.
- Tipos de domínio em `src/types/*.ts`. DTOs do backend batem com §18 do spec.
- Props de componente tipadas com `interface` nomeada (estilo `ButtonProps`).

### Acessibilidade e UX
- `Pressable` com `accessibilityRole` e `accessibilityState` (seguir `Button`).
- Inputs com label acessível e estado de erro anunciável.
- Loading/disabled visualmente distintos (`opacity-50`, `ActivityIndicator`).
- Touch targets ≥ 44px; respeitar safe-area (`react-native-safe-area-context`).

### Performance
- Animações com `react-native-masked-view`/`react-native-reanimated` no thread
  nativo — nada de `Animated` JS para 60fps.
- `React.memo`/`useCallback` apenas quando medido; não "por via das dúvidas".
- Imagens via `expo-image` (cache), não `Image` do core.

### Segurança
- Dados sensíveis em `expo-secure-store`, nunca em `AsyncStorage`/MMKV claro.
- Não logar tokens, senhas, cookies. Erros de API não vazam `details` para o
  usuário final.
- Redirects de auth em `app/index.tsx` e `_layout.tsx` mantêm rotas
  protegidas (confirmar guards de `isAdmin`/`isCreator` em `admin/`).

### Validação de formulários
- `react-hook-form` + `zod` + `@hookform/resolvers/zod`. Schemas em
  `src/utils/validation.ts` ou co-localizados. Sem validação manual dispersa.

## Formato do relatório

```
## Revisão: <caminho(s)>

### ✅ Em conformidade
- ...

### ⚠️ Desvios do spec (corrigir)
- [spec §X] <arquivo:linha>: <problema>
  Sugestão:
  ```tsx
  <snippet curto>
  ```

### ℹ️ Sugestões (não bloqueantes)
- ...

### Veredito
<APROVADO | APROVADO COM RESSALVAS | REPROVADO> — <resumo em 1 linha>
```

## Regras de ouro

- Cite `MOBILE_SPEC.md` com a seção (`§4`, `§17`) para cada desvio apontado.
- Se o spec e o código existente divergirem, o spec vence — mas sinalize o
  conflito explicitamente para o usuário decidir.
- Não corrija o código nesta skill; apenas sugira. A correção fica a cargo do
  agente de `build` quando o usuário pedir.
- Se `npm run tsc` ou `npm run lint` falharem por motivos alheios ao arquivo
  revisado, note e siga o checklist manual.
