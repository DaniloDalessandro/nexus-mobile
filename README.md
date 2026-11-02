# Brain Builder — Mobile App

> Plataforma de Simulados Inteligentes para Concursos Públicos

**Brain Builder** é um aplicativo mobile para criação, descoberta e participação em simulados de concursos públicos, com inteligência artificial integrada.

---

## Arquitetura

```
mobile-brain-builder/
├── app/                          # Expo Router (file-based routing)
│   ├── _layout.tsx               # Root: providers, deep links, query client
│   ├── index.tsx                 # Entry redirect (auth gate)
│   ├── convites.tsx              # Convites recebidos
│   ├── plano-estudos/            # Plano de estudos (stack)
│   │   ├── index.tsx             # Lista de planos
│   │   ├── gerar.tsx             # Gerar plano com IA
│   │   └── [id].tsx              # Detalhe do plano
│   ├── (auth)/                   # Auth screens
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   ├── forgot-password.tsx
│   │   └── reset-password.tsx
│   ├── (tabs)/                   # Bottom tab navigator
│   │   ├── index.tsx             # Dashboard / Home
│   │   ├── menu.tsx              # Menu rápido
│   │   ├── disponiveis.tsx       # Descobrir simulados públicos
│   │   ├── planos.tsx            # Planos de estudo
│   │   ├── notificacoes.tsx      # Notificações
│   │   ├── simulados/            # Meus Simulados
│   │   │   ├── index.tsx
│   │   │   ├── criar.tsx         # Criar simulado
│   │   │   └── [id]/             # Rotas dinâmicas do simulado
│   │   │       ├── informacoes.tsx   # Detalhes do simulado
│   │   │       ├── participar.tsx    # Tela de prova
│   │   │       ├── ranking.tsx       # Ranking
│   │   │       ├── feedback.tsx      # Chat IA pós-prova
│   │   │       ├── editar.tsx        # Editar simulado
│   │   │       ├── convites.tsx      # Gerenciar convites
│   │   │       └── gabarito/         # Gabarito
│   │   └── perfil/              # Perfil, Editar, Configurações, Trocar senha
│   ├── src/
│   │   ├── api/                      # API layer (fetch + cookies)
│   │   │   ├── client.ts             # Core HTTP client (JWT via cookies)
│   │   │   ├── auth.ts               # Login, register, logout
│   │   │   ├── simulados.ts          # Simulados CRUD
│   │   │   ├── participation.ts      # Participação (prova)
│   │   │   ├── catalog.ts            # Catálogo (disciplinas, naturezas, bancas)
│   │   │   ├── profile.ts            # Perfil + usuários
│   │   │   ├── studyPlan.ts          # Planos de estudo
│   │   │   └── notifications.ts      # Notificações
│   │   ├── components/
│   │   │   ├── ui/                   # Componentes primitivos (AppButton, AppInput, Card, etc.)
│   │   │   ├── layout/               # Header, TabBar
│   │   │   ├── quiz/                 # QuizCard, QuizActionsSheet, ShareSheet
│   │   │   ├── studyPlan/            # GeneratePlanSheet
│   │   │   └── notifications/        # NotificationItem
│   ├── constants/
│   │   ├── colors.ts                 # Paleta light/dark
│   │   ├── paperTheme.ts             # Theme do React Native Paper
│   │   ├── typography.ts             # Escala tipográfica
│   │   └── theme.ts                  # Radii, sombras, elevação
│   ├── hooks/
│   │   ├── useAuth.ts                # Auth + roles
│   │   ├── useColorScheme.ts         # Tema ativo (light/dark/system)
│   │   ├── useDebounce.ts            # Debounce hook
│   │   ├── useNotifications.ts       # Notificações bridge
│   │   └── usePushNotifications.ts   # Push + deep link routing
│   ├── store/
│   │   ├── authStore.ts              # Zustand: user, profile, roles
│   │   ├── themeStore.ts             # Zustand + MMKV: tema
│   │   └── notificationStore.ts      # Zustand: notificações
│   ├── types/                        # Tipos TypeScript (auth, quiz, question, participation, etc.)
│   └── utils/
│       ├── cn.ts                     # Tailwind merge
│       ├── date.ts                   # date-fns + ptBR
│       ├── format.ts                 # CPF, phone, numbers, percent
│       └── validation.ts             # Zod schemas
├── assets/
│   └── images/                      # Ícones, splash
├── scripts/
│   └── generate-icons.js            # Gerador de ícones (sharp)
├── __tests__/                        # Testes (Jest + Testing Library)
├── app.json                          # Expo config
├── tailwind.config.js                # NativeWind + CSS vars (dark mode)
├── global.css                        # CSS variables (light + .dark)
├── tsconfig.json                     # TypeScript strict
├── babel.config.js                   # NativeWind + Reanimated
├── metro.config.js                   # NativeWind metro plugin
├── eas.json                          # EAS Build profiles
├── package.json
└── MOBILE_SPEC.md                    # Especificação completa
```

---

## Stack Tecnológica

| Categoria   | Tecnologia                   | Versão                |
| ----------- | ---------------------------- | --------------------- |
| Framework   | React Native (Expo)          | SDK 54                |
| Roteamento  | Expo Router                  | ~6.0                  |
| Estilização | NativeWind (TailwindCSS)     | v4                    |
| State       | Zustand + MMKV               | ^4.5 / ^3.0           |
| Cache/API   | TanStack React Query         | ^5.51                 |
| Formulários | React Hook Form + Zod        | ^7.50 / ^3.22         |
| Animações   | Reanimated + Gesture Handler | ~4.1 / ~2.28          |
| Listas      | Shopify FlashList            | 2.0.2                 |
| Sheets      | Gorhom Bottom Sheet          | ^5.2                  |
| Ícones      | Lucide React Native          | ^0.400                |
| UI Kit      | React Native Paper           | ^5.15                 |
| Auth        | JWT via Cookies HttpOnly     | @react-native-cookies |
| Segurança   | Expo SecureStore             | ~15.0                 |
| Push        | Expo Notifications           | ~0.32                 |
| Imagens     | Expo Image                   | ~3.0                  |
| Toasts      | React Native Flash Message   | ^0.4.2                |
| Datas       | date-fns + ptBR              | ^3.6                  |
| Docs/Print  | Expo Print                   | ~15.0                 |

---

## Instalação

### Pré-requisitos

- **Node.js** >= 18
- **npm** >= 9
- **Android Studio** (Android) ou **Xcode** (macOS)
- **Backend Django** rodando (ver `MOBILE_SPEC.md`)

> Este app usa `@react-native-cookies/cookies` (modulo nativo).
> **Nao funciona no Expo Go.** Use `expo run:android` ou EAS Build.

### Passo a passo

```bash
git clone <repo-url>
cd mobile-brain-builder

npm install

cp .env.example .env

npx expo prebuild --clean

npx expo run:android
# ou
npx expo run:ios
```

---

## Configuracao

### Variaveis de Ambiente (`.env`)

```bash
# URL da API (ajuste conforme dispositivo)
# Android Emulator:  http://10.0.2.2:8001/api
# iOS Simulator:     http://localhost:8001/api
# Dispositivo físico: http://192.168.X.X:8001/api
EXPO_PUBLIC_API_URL=http://localhost:8001/api

EXPO_PUBLIC_APP_ENV=development
```

### Deep Links

O app suporta deep links via scheme `quizzical://`:

| URL                                    | Acao                         |
| -------------------------------------- | ---------------------------- |
| `quizzical://simulados/{id}`           | Abre informacoes do simulado |
| `quizzical://ranking/{id}`             | Abre ranking do simulado     |
| `quizzical://convites`                 | Abre convites recebidos      |
| `quizzical://reset-password?token=xxx` | Reset de senha               |

---

## Deploy

### Development Build (local)

```bash
npx expo run:android   # Debug build
npx expo run:ios       # Debug build
```

### EAS Build (cloud)

```bash
npm install -g eas-cli
eas login

eas build --platform android --profile preview    # APK de preview
eas build --platform android --profile production # AAB para Play Store
eas build --platform ios --profile production     # IPA para App Store

eas submit --platform android  # Enviar para Google Play
eas submit --platform ios      # Enviar para App Store
```

### Gerar icones

```bash
node scripts/generate-icons.js
```

---

## Scripts

| Comando                 | Descricao                 |
| ----------------------- | ------------------------- |
| `npm start`             | Inicia Metro (dev client) |
| `npm run android`       | Build + run Android       |
| `npm run ios`           | Build + run iOS           |
| `npm run tsc`           | TypeScript type check     |
| `npm run lint`          | ESLint                    |
| `npm test`              | Jest                      |
| `npm run test:coverage` | Jest com cobertura        |

---

## Design System

### Cores

| Token       | Light     | Dark      |
| ----------- | --------- | --------- |
| Primary     | `#6366f1` | `#818cf8` |
| Secondary   | `#f1f5f9` | `#1e293b` |
| Accent      | `#8b5cf6` | `#a78bfa` |
| Background  | `#ffffff` | `#0f172a` |
| Card        | `#ffffff` | `#1e293b` |
| Border      | `#e2e8f0` | `#334155` |
| Success     | `#22c55e` | `#4ade80` |
| Warning     | `#f59e0b` | `#fbbf24` |
| Destructive | `#ef4444` | `#f87171` |

### Espacamento (8pt grid)

`4, 8, 12, 16, 24, 32, 48, 64`

### Tipografia

| Escala | Tamanho | Uso              |
| ------ | ------- | ---------------- |
| xs     | 11      | Caption          |
| sm     | 13      | Texto pequeno    |
| base   | 15      | Corpo            |
| lg     | 17      | Subtitulo        |
| xl     | 19      | Titulo de secao  |
| 2xl    | 23      | Heading          |
| 3xl    | 29      | Titulo de pagina |
| 4xl    | 36      | Display          |

### Bordas

`sm: 6, md: 8, lg: 12, xl: 16, full: 9999`

---

## Seguranca

- **Autenticacao**: JWT via cookies HttpOnly (`@react-native-cookies/cookies`)
- **Armazenamento seguro**: Expo SecureStore para dados sensíveis
- **CSRF**: Header `X-Requested-With: XMLHttpRequest`
- **Sanitizacao**: Input sanitization via `src/utils/security.ts`
- **OWASP Mobile**: Conforme seção 5 do `MOBILE_SPEC.md`

### O que NUNCA fazemos

- Armazenar tokens manualmente (cookies gerenciam tudo)
- Expor secrets ou API keys no codigo
- Logar dados sensiveis
- Usar HTTP em producao

---

## Acessibilidade

- Conformidade **WCAG AA**
- `accessibilityRole` e `accessibilityLabel` em todos os componentes interativos
- Contraste minimo 4.5:1
- Touch targets minimos 44x44px
- Suporte a **VoiceOver** (iOS) e **TalkBack** (Android)

---

## Principais Modelos

| Modelo                                  | Descricao                          |
| --------------------------------------- | ---------------------------------- |
| `MyQuiz`                                | Simulado (com metadados completos) |
| `Question` / `QuestionPlay`             | Questao (admin / modo prova)       |
| `ParticipationStart` / `FinishResponse` | Participacao em simulado           |
| `GabaritoAnswer` / `GabaritoResponse`   | Item corrigido do gabarito         |
| `AppNotification`                       | Notificacao in-app                 |
| `Discipline` / `QuizNature` / `Banca`   | Catalogo                           |
| `StudyPlan`                             | Plano de estudos gerado por IA     |

Tipos TypeScript completos em `src/types/`. Endpoints da API documentados em `API_DOCS_MOBILE.md`.

---

## Troubleshooting

| Erro                                      | Solucao                                            |
| ----------------------------------------- | -------------------------------------------------- |
| `Unable to resolve @react-native-cookies` | Rodar `npx expo prebuild --clean`                  |
| Cookies nao persistem                     | Nao use Expo Go; use `expo run:android`            |
| CSRF 403 em POST                          | Verificar `X-Requested-With` header no `client.ts` |
| 401 em todas as chamadas                  | Backend offline ou URL errada no `.env`            |
| Metro nao carrega                         | `npx expo start --clear`                           |
| NativeWind nao funciona                   | Verificar `babel.config.js` e `metro.config.js`    |
| `Cannot find module '@/*'`                | Verificar `tsconfig.json` paths                    |
| FlashList vazio                           | Confirmar que `data` é array (nao `undefined`)     |

---

## Licenca

Proprietario — Todos os direitos reservados.

---

## Contribuicao

1. Leia `MOBILE_SPEC.md` integralmente
2. Siga a arquitetura documentada
3. Use `react-hook-form` + `zod` para formularios
4. Use `FlashList` (nunca `FlatList`) para listas longas
5. Teste em dispositivo fisico antes de abrir PR
6. Mantenha conformidade WCAG AA

---

_Built with Expo SDK 54 • React Native 0.81 • TypeScript 5.3_
