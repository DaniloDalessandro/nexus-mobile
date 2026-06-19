---
name: fix-bug
description: Use quando o usuário reportar um bug, erro, crash, tela branca, exception, TypeError, undefined is not, falha de build do TypeScript, lint, comportamento inesperado, ou pedir para corrigir/consertar/arrumar código no projeto Telmi/Quizzical Brain Builder (React Native/Expo). Diagnostica a causa raiz, propõe correção mínima e valida com tsc/lint. Use também para resolver erros de API (ApiError, 401/403/500), problemas de cookie/JWT, falhas de navegação Expo Router, hydration e warnings do React Native.
---

# Correção de bugs no Quizzical Brain Builder

Diagnostica e corrige bugs em código React Native/Expo do projeto, sempre com
mudança mínima e validação via typecheck/lint. Priorize encontrar a causa raiz
antes de tocar no código — corrija o sintoma só quando a raiz for externa
(backend, lib de terceiro).

## Quando acionar

- O usuário reporta: "quebrou", "deu erro", "crashou", "tela branca", "não
  funciona", "está bugado", "corrige X", "arruma Y", "conserta", "fix".
- Erros explícitos: `TypeError`, `ReferenceError`, `undefined is not`,
  `Cannot read property`, `ApiError`, HTTP 4xx/5xx, exception em runtime.
- Falhas de build: `npm run tsc` ou `npm run lint` reclamando, Metro bundler
  com erro, build Expo/Android falhando por código.
- Comportamento inesperado: estado não atualiza, navegação errada, tela não
  re-renderiza, query não revalida, toast não aparece, dark mode inconsistente.
- NÃO use para criar UI nova (skill `ui-ux`) nem revisão de conformidade
  (skill `spec-review`). Foca em DIAGNOSTICAR e CORRIGIR o que existe.

## Fluxo obrigatório

1. **Reproduza o contexto** — leia o arquivo(s) envolvido(s) com `read` e os
   arquivos adjacentes (imports diretos). Não corrija sem ver o código real.
2. **Identifique a causa raiz** — use o catálogo abaixo como checklist mental.
   Cite `arquivo:linha` ao apontar a causa.
3. **Proponha correção mínima** — edite só o necessário. Não refatore além do
   bug. Se houver débito técnico relacionado, note como sugestão não-bloqueante.
4. **Valide** — rode em paralelo quando possível:
   - Typecheck: `npm run tsc` (alias `tsc --noEmit`)
   - Lint: `npm run lint` (alias `eslint .`)
   Reporte apenas erros ligados à mudança; se o projeto já tinha erros
   pré-existentes unrelated, sinalize mas não tente consertar tudo.
5. **Relate** — diga o que era, o que causava, o que mudou, e como verificar
   manualmente (passo de reprodução).

## Catálogo de causas comuns neste projeto

### 1. `undefined`/`null` em dados de API
- A API pode retornar `null`/campo ausente onde o tipo TS diz `string`.
  Arquivo: `src/api/client.ts` faz parse JSON mas não normaliza shapes.
  - Sintoma: `Cannot read property X of undefined` em render.
  - Fix: optional chaining (`quiz?.title`), guard de render (`if (!quiz)
    return <Skeleton/>`), ou normalizar no adapter da API em
    `src/api/<area>.ts` antes de devolver para a UI.
- `apiRequest` retorna `null as T` para 204/empty body. Quem chama
  `.map()` em `null` quebra. Sempre tratar `null` quando o endpoint pode
  ser 204 (ex.: `DELETE`, `respondInvite`).

### 2. `ApiError` mal tratado
- `apiRequest` lança `ApiError` com `status`, `message`, `details`.
  Capturar como `catch (err: any) { toastError('x', err.message) }` é o
  padrão do projeto (ver `participar.tsx`). Não use `err.toString()` nem
  exponha `err.details` para o usuário.
- 401 = sessão expirada → chamar `useAuthStore.getState().clearAuth()` e
  redirecionar para `/(auth)/login`. O `QueryClient` em `app/_layout.tsx`
  já desativa retry em 401; não reponha esse retry.
- 403 = falta de role → toast "Sem permissão", não desloga.
- 400 com `details` de validação do DRF (objeto por campo) → mapear campos
  para erros do `react-hook-form` via `setError`.
- 404 em `[id]` → tela `EmptyState` com "Não encontrado" + botão voltar,
  não crash.
- 500/502 → toast genérico "Erro no servidor. Tente novamente." Não vazar
  `details`.

### 3. Cookies / JWT
- Backend usa cookies HttpOnly via `@react-native-cookies/cookies`. Nunca
  armazene token manualmente. Se auth "some" entre abre/fecha app:
  - Confirmar `CookieManager.setFromResponse(API_HOST, ...)` em `client.ts`
    está sendo chamado após login (linhas 69-74).
  - Android emulador: `BASE_URL` deve ser `http://10.0.2.2:8001/api` (não
    `localhost`) — ver `client.ts:6`. Em device físico, IP da LAN ou HTTPS.
  - iOS: permitir arbitrary loads só em dev (`app.json` `infoPlist`
    `NSAppTransportSecurity`).
- `clearAuth` em `authStore.ts` chama `CookieManager.clearAll()` — se
  logout não desloga de verdade, verificar se `logout()` em
  `src/api/auth.ts` está sendo chamado (ele chama `/accounts/logout/` no
  backend antes de limpar cookies).

### 4. Estado e re-render
- Zustand: selectors granulares. `const { user, profile, roles } =
  useAuthStore()` re-renderiza em qualquer mudança desses três. Se componente
  re-renderiza demais, usar `useAuthStore((s) => s.user)` por campo.
- Não duplicar estado de servidor no Zustand. Se `quiz` vem de `useQuery`,
  não espelhar em `useState`. Para derivar, usar `useMemo`.
- `useEffect` com deps faltando causando loop ou stall — o projeto usa
  `eslint-disable-next-line react-hooks/exhaustive-deps` em `participar.tsx`
  como escape controlado. Só recriar esse padrão com justificativa clara.
- `setTimeout`/timer sem cleanup → vaza. Sempre `return () =>
  clearTimeout(t)` no effect (ver `participar.tsx:74-75`).

### 5. React Query
- `enabled: !!id` em queries com `id` da URL — se `id` virar `undefined`
  (rota mal formada), query nunca roda e tela fica em loading eterno. Tratar
  com guard render retornando `EmptyState`/redirect.
- Mutations: `onSuccess` que dispara `router.replace` antes do estado
  estabilizar → usar `onSuccess` + `await` quando precisa buscar dado
  extra (padrão de `participar.tsx:45-53`).
- `staleTime: 30_000` global em `_layout.tsx`. Não abaixar sem motivo.
- `retry: 2` global exceto 401. Não sobrescrever por query sem motivo.

### 6. Expo Router / navegação
- `router.push('/simulados/${id}/informacoes' as any)` — o `as any` é
  convenção do projeto para rotas dinâmicas tipadas fracamente. Mantenha.
- `useLocalSearchParams<{ id: string }>()` — `id` pode ser `undefined`
  até a navegação resolver. Sempre guard.
- Deep links via `handleDeepLink` em `app/_layout.tsx`. Se deep link não
  abre tela certa: verificar `Linking.parse` do `quizzical://` scheme,
  confirmar scheme em `app.json` `scheme`.
- Redirect de auth: `app/index.tsx` e layouts de grupo `(tabs)`, `admin`
  devem checar `isLoading` ANTES de `user` (splash primeiro, depois
  redirect) — ver §5 do spec.
- `router.replace` vs `router.push`: usar `replace` pós-login/logout para
  não empilhar histórico.

### 7. NativeWind / estilo
- `className` não aplica → confirmar `global.css` importado em
  `app/_layout.tsx` (linha 14) e `tailwind.config.js` `content` cobre
  `app/**` e `src/**`.
- Cores dinâmicas (`colors.primary` do `useColorScheme`) só funcionam em
  props `style` ou props de cor de ícone — NÃO em `className`. Em
  `className` use tokens `bg-primary`, `text-foreground`.
- `cn()` (tailwind-merge) pode descartar classes conflitantes inesperadas.
  Se uma classe custom some, inspecione ordem em `cn(...)` — o último
  argumento vence.
- Dark mode não troca: `useColorScheme` depende de `useThemeStore().mode`
  ('light'|'dark'|'system'). Se fixo em system e usuário mudou tema, ver
  `themeStore.ts`.

### 8. Tipagem
- `strict: true` no `tsconfig.json`. `any` existente é débito; não adicionar
  novo `any` sem justificativa. Quando precisar, comentar por que.
- `as any` em rotas do expo-router é aceito (convenção). Em outros lugares,
  preferir `as unknown as X` com tipo mais específico ou genérico.
- `Record<string, any>` em cookies do `client.ts` é intencional (tipos da
  lib `@react-native-cookies/cookies` são fracos). Não espalhar.

### 9. Sheets / modais / listas
- `BottomSheet` usa `forwardRef<BottomSheetModal>`. Para abrir:
  `ref.current?.present()`, fechar: `ref.current?.close()`. Esquecer o
  `BottomSheetModalProvider` no `_layout.tsx` (linha 105) faz sheet não
  abrir silenciosamente.
- `FlashList` sem `estimatedItemSize` avisa e degrada performance. Definir
  numérico.
- `keyExtractor` obrigatório em `FlashList` — esquecer causa warning + keys
  duplicadas.

### 10. Formulários
- `react-hook-form` + `zod`. Erros de validação só aparecem se
  `<Controller>` estiver conectado e `errors.x?.message` renderizado.
- `Input` do projeto já tem prop `error`. Conectar com
  `fieldState.error?.message`.
- Não chamar `reset()` do form antes do mount — usar `defaultValues` ou
  `reset` dentro de `useEffect`.

### 11. Teclado / safe-area
- `KeyboardAvoidingView` em iOS com `behavior="padding"`. Em Android,
  `undefined` (windowSoftInputMode cuida). Configurar em `AndroidManifest`
  via `app.json` `androidEditText` se precisar.
- Telas com header customizado precisam de `useSafeAreaInsets().top` no
  padding (ver `Header.tsx`). Sem isso, conteúdo sob status bar.

### 12. Build / bundler
- Metro cache corrompido: `npx expo start --clear` (ou `-c`).
- Erro de "duplicate module" / versão conflitante: checar
  `package-lock.json` e `node_modules`. Tentar `rm -r node_modules` +
  `npm install` (no Windows: `Remove-Item -Recurse node_modules`).
- NativeWind v4: requer `babel.config.js` com `nativewind/babel` e
  `metro.config.js` com `withNativeWind`. Se estilo para de funcionar após
  instalar lib, validar esses dois.
- `expo-env.d.ts` e `nativewind-env.d.ts` devem existir (tsconfig inclui).

## Anti-padrões ao corrigir

- ❌ Enrolar em `try/catch` silencioso que esconde a causa. Se precisa
  capturar, logar (em dev) ou propagar como `ApiError`/toast.
- ❌ Adicionar `if (x) {...} if (!x) {...}` espalhado em vez de normalizar
  na fonte (API adapter).
- ❌ Trocar `apiRequest` por `fetch` direto "para ver se funciona" — quebra
  cookie/JWT.
- ❌ Substituir `as any` por `as any` em mais lugares. Reduzir tipagem
  fraca, não aumentar.
- ❌ "Comentar para ver se para o erro" e deixar comentado. Comente com
  `// FIXME: <motivo>` se precisar isolar, mas resolva antes de finalizar.
- ❌ Reescrever o arquivo inteiro para um bug de uma linha.
- ❌ Adicionar `eslint-disable` para calar o linter sem justificativa.

## Formato do relatório

```
## Bug: <descrição curta>

**Causa raiz**
<arquivo:linha> — <o que estava errado e por que quebrava>

**Mudança**
- <arquivo>: <o que foi alterado, em 1 linha>

**Por que funciona agora**
<1-2 frases explicando o fix>

**Verificação**
- [x] `npm run tsc` — <ok / erros unrelated: ...>
- [x] `npm run lint` — <ok / avisos unrelated: ...>
- [ ] Manual: <passo para o usuário confirmar no app>

**Sugestões (não bloqueantes)**
- <débito técnico relacionado, se houver>
```

## Regras de ouro

- Sempre leia o arquivo real antes de editar. Não corrija de memória.
- Faça a mudança mínima que resolve o bug + mantém o código idiomático ao
  projeto (estilo dos irmãos no mesmo diretório).
- Se a causa for backend (DRF), confirme no `MOBILE_SPEC.md` §17
  (Referência de Endpoints) o caminho/método esperado antes de assumir bug
  do mobile. O mobile NÃO pode modificar o backend.
- Se o bug envolver auth/cookies, reproduza o raciocínio em §5 do spec.
- Se o fix exigir mudar contrato de tipo em `src/types/*.ts`, verifique
  onde o tipo é consumido com `grep` antes de alterar.
- Nunca commit sem o usuário pedir. Apenas corrija o código.
- Se `tsc`/`lint` quebrarem por causa do fix, itere até ficar verde. Não
  entregue com erros novos introduzidos pela sua mudança.
