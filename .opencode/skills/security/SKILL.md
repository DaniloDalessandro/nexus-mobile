---
name: security
description: Use quando o usuário pedir revisão de segurança, auditoria de segurança, hardening, OWASP mobile, verificar vulnerabilidades, vazamento de dados, proteção de auth/cookies/JWT, armazenamento seguro, deep links maliciosos, validação de input, tratamento de tokens, secrets em código, HTTPS/transport security, ou mencionar conformidade com a seção 5 do MOBILE_SPEC.md (Autenticação e Segurança) do projeto Telmi/Quizzical Brain Builder. Audita código React Native/Expo contra vulnerabilidades mobile e propõe correções.
---

# Segurança no Quizzical Brain Builder

Audita e corrige questões de segurança no app React Native/Expo, com foco no
modelo de autenticação por cookies HttpOnly + JWT do backend Django (§5 do
`MOBILE_SPEC.md`), armazenamento seguro, deep links, push tokens, validação
de input, proteção de rotas e não-vazamento de dados sensíveis.

## Quando acionar

- O usuário pede: "revisa segurança", "audita segurança", "tem vazamento?",
  "está seguro?", "OWASP", "hardening", "vulnerabilidades", "protege X".
- O usuário menciona: JWT, cookies, tokens, secrets, senhas, `.env`,
  `SecureStore`, MMKV, deep link malicioso, HTTPS, pinning, role/permission
  bypass, dados sensíveis em log.
- O usuário vai mexer em auth, login, logout, rota protegida, formulário com
  senha, upload de arquivo, push notifications, deep links.
- NÃO use para UI genérica (`ui-ux`), bug não-relacionado a segurança
  (`fix-bug`), ou revisão de conformidade ampla (`spec-review`). Foca em
  SEGURANÇA da informação.

## Fontes de verdade (leia antes de opinar)

- `MOBILE_SPEC.md` §5 — Autenticação e Segurança (estratégia de cookies,
  CSRF, proteção de rotas, roles).
- `MOBILE_SPEC.md` §6 — API Client (formato esperado do `apiRequest`).
- `MOBILE_SPEC.md` §17 — Referência de Endpoints (não inventar rotas).
- `src/api/client.ts` — implementação real do wrapper HTTP + cookies.
- `src/store/authStore.ts` — sessão em memória (Zustand), sem token no estado.
- `src/hooks/usePushNotifications.ts` — registro de push token.
- `src/store/themeStore.ts` — uso de MMKV (apenas dados não-sensíveis).
- `app/_layout.tsx` — `QueryClient`, deep links, providers.
- `app/(tabs)/_layout.tsx`, `app/admin/_layout.tsx` — guards de rota.

## Fluxo de auditoria

1. **Localize** a superfície relevante com `grep`/`read`: auth, cookies,
   storage, deep links, push, uploads, rota protegida, inputs de senha.
2. **Cruze** cada item do checklist abaixo contra o código real. Cite
   `arquivo:linha` para cada achado.
3. **Classifique** por severidade: 🔴 Crítico (RCE, auth bypass, vazamento
   de credencial), 🟠 Alto (data exposure, IDOR, session fix), 🟡 Médio
   (info leak, weak validation), 🔵 Baixo (hardening, boas práticas).
4. **Proponha correção mínima** com snippet enxuto. Não reescreva arquivos.
5. **Valide** com `npm run tsc` e `npm run lint` se tocar código. Erros
   novos introduzidos pelo fix devem ser resolvidos antes de entregar.
6. **Relate** no formato definido no final.

## Checklist de segurança

### 1. Cookies e JWT (crítico)
- ✅ Tokens JWT vivem **somente** em cookies HttpOnly definidos pelo backend
  Django. O mobile **nunca** lê, armazena ou manipula `access_token`/
  `refresh_token` em JS. Confirmar em `src/api/client.ts` (linhas 49-52,
  69-74): apenas `CookieManager.get/setFromResponse`, sem parse manual.
- ❌ Nunca persistir tokens em `AsyncStorage`, `MMKV`, `SecureStore`, estado
  global ou `localStorage`-equivalente. Se encontrar, remover — o cookie
  HttpOnly já persiste entre sessões.
- ✅ `CookieManager.clearAll()` no logout (`src/api/auth.ts:48-50`) para
  invalidar cookies locais. Confirmar que `logout()` chama `/accounts/logout/`
  no backend ANTES de limpar (invalida refresh server-side).
- ✅ Não enviar `Authorization: Bearer ...` header manualmente. O cookie
  viaja via `Cookie: ` header montado em `client.ts:50-52`.
- ⚠️ Android emulador usa `http://10.0.2.2:8001` (não `localhost`). Em
  device físico, IP da LAN em dev OU **HTTPS obrigatório em produção**
  (ver item 8). Cookies HttpOnly sobre HTTP claro em produção = vazamento
  de token em rede.
- ⚠️ `credentials: 'include'` em todo `fetch` (já em `client.ts:66`). Se
  alguém adicionar `fetch` direto sem isso, auth quebra silenciosamente.

### 2. Armazenamento de dados
- ✅ **Sensível** (tokens, senhas, dados pessoais PF, CPF) → `expo-secure-store`
  quando precisar persistir algo sensível no device (raro neste projeto;
  auth já é cookie). Nunca em `MMKV`/`AsyncStorage` sem criptografia.
- ✅ **Não-sensível** (tema `themeStore.ts`, preferências de UI) → `MMKV`
  está ok. Confirmar que nada além de UI prefs vai para MMKV.
- ❌ Nunca gravar senha mesmo criptografada no device. Senha só transita na
  request de login e é descartada.
- ⚠️ `expo-secure-store` exige `requireAuthentication` apenas para itens
  críticos (biometria); default já é keychain/keystore. Para push token,
  não há necessidade de SecureStore — é dado não-sensível, vai direto ao
  backend via PATCH.

### 3. Não-vazamento em logs e erros
- ❌ Nunca `console.log` de: senha, token, cookie header, `error.details`
  de `ApiError`, dados pessoais (CPF, e-mail em produção), `Authorization`.
- ✅ `ApiError` (`src/api/client.ts:20-29`) tem `details` com payload bruto
  do DRF. Em UI, exibir só `error.message` (user-friendly). `details` é
  para telemetria interna em dev, nunca para toast/alert.
- ✅ `catch (err: any) { toastError('x', err.message) }` é o padrão
  (ver `participar.tsx:99-101`). Não passar `err.details` ou
  `JSON.stringify(err)` para a UI.
- ⚠️ Em dev, logs de erro são aceitáveis com guard `if (__DEV__)`. Em
  produção, remover ou redirecionar para serviço de telemetria (Sentry,
  etc.) sem dados sensíveis.
- ⚠️ `console.warn`/`console.error` do RN aparecem em logs de device
  acessíveis via adb logcat / Xcode console. Cuidado com payloads.

### 4. Validação de input (client-side)
- ✅ Toda entrada do usuário validada com `zod` antes de ir ao backend
  (`src/utils/validation.ts`: `loginSchema`, `registerSchema`,
  `resetPasswordSchema`, `cpfSchema`). Reutilizar schemas existentes.
- ✅ Em formulários, `react-hook-form` + `@hookform/resolvers/zod`. Não
  confiar só em validação visual.
- ⚠️ Validação client-side é **UX**, não segurança. O backend Django é a
  fonte de verdade. Não assumir que input chega limpo no servidor.
- ❌ Nunca interpolar string do usuário direto em URL sem encode. Usar
  `URLSearchParams` (padrão de `simulados.ts:8-12`) ou
  `encodeURIComponent` para query params.
- ⚠️ Para `id` de rota dinâmica (`[id]`), validar formato esperado
  (UUID/string numérica) antes de chamar API. Não confiar cegamente em
  `useLocalSearchParams`.

### 5. Proteção de rotas e roles
- ✅ Layouts de grupo fazem guard: `(tabs)/_layout.tsx` (linha 22) redireciona
  para `/(auth)/login` se `!user`. `admin/_layout.tsx` deve checar
  `isAdmin` via `useAuth()`. Confirmar ambos.
- ✅ `isLoading` deve ser checado ANTES de `user` — splash primeiro, depois
  redirect (evita flash de login em sessão válida). Ver padrão em
  `(tabs)/_layout.tsx:15-22`.
- ✅ `useAuth()` (`src/hooks/useAuth.ts`) expõe `isAdmin`, `isCreator`,
  `isParticipant`. Usar essas flags para mostrar/esconder UI e bloquear
  ações, **mas** sempre validar no backend também (defense in depth).
- ❌ Nunca esconder botão de admin só com CSS/conditional — bloquear a
  chamada de API também, e o backend deve retornar 403.
- ⚠️ Deep links podem tentar forçar navegação para rota admin. Validar
  role ANTES de `router.push` em `handleDeepLink` (`app/_layout.tsx:17-51`).

### 6. Deep links (scheme `quizzical://`)
- ✅ `handleDeepLink` em `app/_layout.tsx` faz parse via `Linking.parse` e
  switch explícito por `hostname`. Não usa `eval` nem `new Function` em
  payload. Manter esse padrão.
- ❌ Nunca passar `queryParams` direto para `router.push` sem validação.
  Confirmar: `reset-password` checa `token` existe antes de navegar
  (linha 31-33). Aplicar mesmo guard a `convites?code=`.
- ⚠️ Validar formato de `id` extraído de `path` antes de push
  (`/simulados/${id}/...`). `id` deve ser UUID ou numérico; rejeitar
  otherwise para evitar rota inesperada.
- ⚠️ Universal links (HTTPS) em produção devem ter `apple-app-site-
  association` / `assetlinks.json` no domínio. Em dev, scheme custom é ok.
- ⚠️ Não aceitar deep link de qualquer app. O scheme é registrado pelo
  Expo, mas se abrir URL externa via `Linking.openURL`, validar protocolo
  (allowlist `http(s):`, `mailto:`).

### 7. Push notifications
- ✅ `usePushNotifications.ts` registra token via PATCH em
  `/accounts/profile/` (linha 42-45). Token é opaco, não-sensível.
- ✅ Handler só roteia para telas internas via `resolveRoute` (switch
  tipado). Não executa código de `data` arbitrário.
- ⚠️ `data` da notificação vem do backend/servidor de push — tratar como
  não-confiável. Validar `quiz_id` formato antes de navegar.
- ❌ Nunca enviar payload sensível (CPF, e-mail, senha) no corpo da
  notificação — texto de push é visível na tela de bloqueio.
- ⚠️ Pedir permissão só após login (já feito: `if (!user) return` linha 57).
  Não solicitar antes do consentimento do usuário.

### 8. Transport security
- ✅ Dev: HTTP permitido apenas para emulador (`10.0.2.2`) ou LAN. Em
  device físico fora da LAN, **HTTPS obrigatório**.
- 🔴 Produção: `EXPO_PUBLIC_API_URL` deve ser `https://...`. Cookies
  HttpOnly + `Secure` só trafegam sobre HTTPS. Confirmar antes de build
  de release.
- ⚠️ iOS: `NSAppTransportSecurity` em `app.json` deve ter
  `NSAllowsArbitraryLoads: false` em produção. Em dev, allow local é ok.
- ⚠️ Android: `usesCleartextTraffic` deve ser `false` em produção
  (configurado via `app.json` `android.usesCleartextTraffic` ou plugin).
- 🔵 Opcional: certificate pinning para APIs críticas (não obrigatório
  para este projeto, mas considerar para release pública).

### 9. Secrets e variáveis de ambiente
- ✅ `EXPO_PUBLIC_*` em `.env` são embutidas no bundle em texto plano
  **visíveis no APK/IPA**. Só usar para URLs/config não-secretas
  (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_APP_ENV`). Confirmar que
  `.env.example` não contém segredo real.
- ❌ Nunca colocar chaves de API, secret JWT, senha de DB, token de
  serviço em `EXPO_PUBLIC_*` ou em qualquer arquivo versionado. Backend
  é quem detém secrets; o mobile só fala com a API.
- ✅ `.gitignore` já ignora `.env` e `.env.local` (linhas 35-36). Confirmar
  que nenhum `.env` real está commitado.
- ⚠️ Push token do Expo (`getExpoPushTokenAsync`) usa
  `EXPERIENCE_ID`/project — não é secret. Ok em runtime.

### 10. Upload de arquivos
- ✅ `uploadMultipart` em `src/api/client.ts:145-188` envia `FormData`
  com `file`. Confirmar `Content-Type` do arquivo (não setar
  `application/json` quando há `FormData` — já tratado, linha 63-64).
- ⚠️ Validar tipo MIME e tamanho do arquivo **antes** de upload
  (ex.: PDF/DOCX ≤ 10MB para importação IA). Não confiar só no backend.
- ⚠️ Para `expo-document-picker`/`expo-image-picker`, usar
  `type: 'application/pdf'`/`'image/*'` para limitar seleção. Não aceitar
  `application/octet-stream` genérico.
- ❌ Nunca fazer `fetch` de URL `file://` remota arbitrária. Só URIs
  locais retornadas pelos pickers.

### 11. XSS / injection em RN
- RN não tem DOM/`innerHTML`, então XSS clássico é raro. Mas:
- ❌ Nunca usar `WebView` com `html` interpolando string do usuário sem
  escape. Se precisar de WebView, sanitizar input e desabilitar
  `javaScriptEnabled` quando possível.
- ⚠️ `react-native-flash-message` renderiza `message` como texto — ok.
  Não passar HTML cru.
- ⚠️ Links em notificações/notificações deep link: validar antes de
  `Linking.openURL` externo (allowlist de protocolos).

### 12. Dependências
- 🔵 Antes de instalar nova dep, checar reputação/maintainer. Preferir
  oficiais Expo/RN community.
- 🔵 Manter `npm audit` limpo para high/critical. Rode `npm audit` e
  reporte achados relevantes.
- 🔵 Cuidado com deps que exigem `postinstall` executando scripts
  arbitrários. Revisar `package.json` antes de `npm install`.

### 13. CSRF
- O backend Django usa JWT via cookies (não SessionAuth), então CSRF é
  mitigado por padrão em DRF com `JWTAuthentication` (§5 do spec).
- ✅ `X-Requested-With: XMLHttpRequest` header já enviado em
  `client.ts:61` — marca como AJAX. Manter.
- ⚠️ Se o backend algum dia ativar SessionAuthentication, CSRF cookie
  precisa ser lido e enviado como `X-CSRFToken`. Documentar se necessário.

### 14. Sessão e logout
- ✅ Logout completo: chamar `/accounts/logout/` (invalida refresh
  server-side) → `CookieManager.clearAll()` → `clearAuth()` no store.
- ❌ Nunca fazer só `clearAuth()` sem chamar o endpoint — refresh token
  fica válido no servidor (window de abuso).
- ⚠ Após logout, `router.replace('/(auth)/login')` (não `push`) para
  evitar voltar para área logada via back.
- ⚠ 401 em qualquer request → considerar sessão expirada. `QueryClient`
  em `_layout.tsx:87-90` já desabilita retry em 401. Complementar com
  interceptador que chama `clearAuth()` + redirect (se ainda não feito).

### 15. Dados sensíveis em estado/UI
- ❌ Não exibir CPF/e-mail/telefone completos em listas públicas. Mascarar
  (`***.***.123-45`).
- ⚠️ Screenshots desativados em telas com dado sensível? Considerar
  `expo-screen-orientation`/flag nativa para telas de prova/resultado.
- ⚠️ Não deixar senha no estado de form por mais tempo que o necessário.
  `react-hook-form` não persiste após submit por padrão.

## Formato do relatório

```
## Auditoria de segurança: <escopo>

### 🔴 Crítico (corrigir antes de produção)
- [item] <arquivo:linha>: <descrição>
  Risco: <o que pode acontecer>
  Correção:
  ```tsx
  <snippet enxuto>
  ```

### 🟠 Alto
- ...

### 🟡 Médio
- ...

### 🔵 Baixo / hardening
- ...

### ✅ Em conformidade
- <itens verificados e ok, citando arquivo>

### Veredito
<APROVADO | APROVADO COM RESSALVAS | REPROVADO> — <resumo em 1 linha>

### Validação
- [x] `npm run tsc` — <ok / erros unrelated>
- [x] `npm run lint` — <ok / avisos unrelated>
```

## Anti-padrões a evitar

- ❌ Armazenar token JWT em `AsyncStorage`/`MMKV`/estado global.
- ❌ `console.log` de credenciais, tokens, cookies, `error.details`.
- ❌ Exibir `error.details` (payload DRF bruto) em toast/alert.
- ❌ Interpolar input de usuário em URL sem `encodeURIComponent`/
  `URLSearchParams`.
- ❌ `fetch` direto sem `credentials: 'include'` e sem cookie header.
- ❌ `Authorization: Bearer` manual — cookie HttpOnly já resolve.
- ❌ Guard de rota só checando `user`, esquecendo `isLoading` (flash).
- ❌ Guard de role só na UI, sem validar no backend.
- ❌ Deep link: `router.push(queryParams.x)` sem validação.
- ❌ `EXPO_PUBLIC_*` com segredo real (vira texto plano no bundle).
- ❌ `http://` em build de produção (`EXPO_PUBLIC_API_URL`).
- ❌ Logout sem chamar `/accounts/logout/` no backend.
- ❌ WebView com `html` interpolado sem escape.

## Regras de ouro

- Defesa em profundidade: validar client-side (UX) **e** confiar que o
  backend valida (segurança). Nunca assumir que o mobile é a única barreira.
- O modelo de segurança deste projeto é **cookie HttpOnly + JWT**. Toda
  "boa ideia" de guardar token em storage local é um retrocesso — rejeitar.
- Dados do backend (`error.details`, payloads) são não-confiáveis até
  prova em contrária. Tratar como input externo na UI.
- Quando mexer em auth/cookie/logout, ler §5 do spec inteiro antes.
- Quando mexer em deep link, validar payload como não-confiável.
- Nunca commitar `.env` real, chaves, senhas. Confirmar com `git status`
  antes de qualquer commit que o usuário peça.
- Se achar vulnerabilidade crítica, priorizar no relatório e sinalizar
  bloqueio para produção.
- Após editar código de segurança, sempre rode `npm run tsc` e
  `npm run lint`. Corrija erros novos antes de finalizar.
