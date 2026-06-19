# 🧠 Brain Builder — Mobile App

> Plataforma de Simulados Inteligentes para Concursos Públicos

**Brain Builder** é um aplicativo mobile premium para criação, descoberta e participação em simulados de concursos públicos, com inteligência artificial integrada.

---

## 📱 Preview

<table>
  <tr>
    <td align="center"><strong>Light Mode</strong></td>
    <td align="center"><strong>Dark Mode</strong></td>
  </tr>
  <tr>
    <td><img src="assets/images/icon.png" width="80" /></td>
    <td>🌙</td>
  </tr>
</table>

---

## 🏗 Arquitetura

```
mobile-brain-builder/
├── app/                          # Expo Router (file-based routing)
│   ├── _layout.tsx               # Root: providers, deep links, query client
│   ├── index.tsx                 # Entry redirect (auth gate)
│   ├── (auth)/                   # Auth screens (login, register, forgot/reset)
│   ├── (tabs)/                   # Bottom tab navigator (5 tabs)
│   │   ├── index.tsx             # Dashboard / Home
│   │   ├── simulados/            # Meus Simulados
│   │   ├── disponiveis.tsx       # Descobrir simulados públicos
│   │   ├── notificacoes.tsx      # Notificações
│   │   └── perfil/              # Perfil, Editar, Configurações
│   ├── simulados/                # Quiz flow (stack)
│   │   ├── criar.tsx             # Wizard: criar simulado (4 steps)
│   │   └── [id]/                # Dynamic quiz routes
│   │       ├── informacoes.tsx   # Detalhes do simulado
│   │       ├── participar.tsx    # Tela de prova
│   │       ├── ranking.tsx       # Ranking
│   │       ├── feedback.tsx      # Chat IA pós-prova
│   │       ├── editar.tsx        # Editar simulado
│   │       ├── convites.tsx      # Gerenciar convites
│   │       └── gabarito/         # Gabarito
│   ├── admin/                    # Admin panel (stack)
│   │   ├── index.tsx             # Dashboard admin
│   │   ├── usuarios.tsx          # Gestão de usuários
│   │   ├── disciplinas.tsx       # CRUD disciplinas
│   │   ├── tipos.tsx             # CRUD naturezas
│   │   ├── perguntas.tsx         # CRUD questões + IA
│   │   ├── tags.tsx             # Tags
│   │   ├── bancas.tsx           # Bancas
│   │   └── avisos.tsx           # Avisos globais
│   └── convites.tsx              # Convites recebidos
├── src/
│   ├── api/                      # API layer (fetch + cookies)
│   │   ├── client.ts             # Core HTTP client (JWT via cookies)
│   │   ├── auth.ts               # Login, register, logout
│   │   ├── simulados.ts          # Simulados CRUD
│   │   ├── participation.ts      # Participação (prova)
│   │   ├── questions.ts          # Questões
│   │   ├── catalog.ts            # Catálogo (disciplinas, naturezas, etc)
│   │   ├── profile.ts            # Perfil + usuários
│   │   ├── notifications.ts      # Notificações
│   │   └── admin.ts              # IA (geração de simulados)
│   ├── components/
│   │   ├── ui/                   # 20+ componentes primitivos
│   │   │   ├── Button, Input, Card, Badge, Avatar
│   │   │   ├── Skeleton, Skeletons (9 layouts)
│   │   │   ├── ProgressBar, Switch, Select, Checkbox
│   │   │   ├── Separator, EmptyState, ErrorBoundary
│   │   │   ├── BottomSheet, Toast
│   │   │   └── index.ts          # Barrel exports
│   │   ├── layout/
│   │   │   ├── Header.tsx        # Header customizado
│   │   │   └── TabBar.tsx        # TabBar reutilizável
│   │   ├── quiz/
│   │   │   ├── QuizCard.tsx      # Card de simulado
│   │   │   ├── QuizActionsSheet.tsx  # Menu de ações
│   │   │   ├── ParticipationConfirmSheet.tsx
│   │   │   ├── IncorporateButton.tsx
│   │   │   ├── ShareSheet.tsx
│   │   │   └── CreateQuizWithAiSheet.tsx
│   │   ├── admin/
│   │   │   ├── CatalogSheet.tsx
│   │   │   ├── DeleteConfirmSheet.tsx
│   │   │   └── CreateQuestionWithAiSheet.tsx
│   │   └── notifications/
│   │       └── NotificationItem.tsx
│   ├── constants/
│   │   ├── colors.ts             # Paleta completa light/dark
│   │   ├── typography.ts         # Escala tipográfica
│   │   └── theme.ts              # Radii, sombras, elevação
│   ├── hooks/
│   │   ├── useAuth.ts            # Auth + roles
│   │   ├── useColorScheme.ts     # Tema ativo (light/dark/system)
│   │   ├── useDebounce.ts        # Debounce hook
│   │   ├── useNotifications.ts   # Notificações bridge
│   │   ├── usePushNotifications.ts # Push + deep link routing
│   │   └── useNetworkStatus.ts   # Online/offline detection
│   ├── store/
│   │   ├── authStore.ts          # Zustand: user, profile, roles
│   │   ├── themeStore.ts         # Zustand + MMKV: tema
│   │   └── notificationStore.ts  # Zustand: notificações
│   ├── types/
│   │   ├── auth.ts, quiz.ts, question.ts
│   │   ├── participation.ts, notification.ts, catalog.ts
│   └── utils/
│       ├── cn.ts                 # Tailwind merge
│       ├── date.ts               # date-fns + ptBR
│       ├── format.ts             # CPF, phone, numbers
│       ├── validation.ts         # Zod schemas
│       ├── secureStorage.ts      # Expo SecureStore wrapper
│       └── security.ts           # Sanitização, rate limit
├── assets/
│   ├── images/                   # Ícones, splash
│   └── fonts/                    # Fontes customizadas
├── scripts/
│   └── generate-icons.js         # Gerador de ícones (sharp)
├── app.json                      # Expo config
├── tailwind.config.js            # NativeWind + CSS vars (dark mode)
├── global.css                    # CSS variables (light + .dark)
├── tsconfig.json                 # TypeScript strict
├── babel.config.js               # NativeWind + Reanimated
├── metro.config.js               # NativeWind metro plugin
├── package.json                  # Dependencies
└── MOBILE_SPEC.md                # Especificação completa
```

---

## 🚀 Stack Tecnológica

| Categoria | Tecnologia | Versão |
|-----------|-----------|--------|
| Framework | React Native (Expo) | SDK 52 |
| Roteamento | Expo Router | ~4.0 |
| Estilização | NativeWind (TailwindCSS) | v4 |
| State | Zustand + MMKV | ^4.5 / ^3.0 |
| Cache/API | TanStack React Query | ^5.51 |
| Formulários | React Hook Form + Zod | ^7.50 / ^3.22 |
| Animações | Reanimated + Gesture Handler | ~3.16 / ~2.20 |
| Listas | Shopify FlashList | 1.7.3 |
| Sheets | Gorhom Bottom Sheet | ^4.6 |
| Ícones | Lucide React Native | ^0.400 |
| Auth | JWT via Cookies HttpOnly | @react-native-cookies |
| Segurança | Expo SecureStore | ~14.0 |
| Push | Expo Notifications | ~0.29 |
| Imagens | Expo Image | ~2.0 |
| Toasts | React Native Flash Message | ^0.4.2 |
| Datas | date-fns + ptBR | ^3.6 |

---

## 📦 Instalação

### Pré-requisitos

- **Node.js** ≥ 18
- **npm** ≥ 9
- **Android Studio** (Android) ou **Xcode** (macOS)
- **Backend Django** rodando (ver `MOBILE_SPEC.md`)

> ⚠️ Este app usa `@react-native-cookies/cookies` (módulo nativo).
> **Não funciona no Expo Go.** Use `expo run:android` ou EAS Build.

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

## ⚙️ Configuração

### Variáveis de Ambiente (`.env`)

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

| URL | Ação |
|-----|------|
| `quizzical://simulados/{id}` | Abre informações do simulado |
| `quizzical://ranking/{id}` | Abre ranking do simulado |
| `quizzical://convites` | Abre convites recebidos |
| `quizzical://reset-password?token=xxx` | Reset de senha |

---

## 🚢 Deploy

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

### Gerar ícones

```bash
npm install --save-dev sharp
node scripts/generate-icons.js
```

---

## 🧪 Testes

```bash
npm run tsc              # TypeScript type check
npm run lint             # ESLint
```

Para testes manuais completos, consulte a seção 19 do `MOBILE_SPEC.md`.

---

## 🎨 Design System

### Cores

| Token | Light | Dark |
|-------|-------|------|
| Primary | `#6366f1` | `#818cf8` |
| Secondary | `#f1f5f9` | `#1e293b` |
| Accent | `#8b5cf6` | `#a78bfa` |
| Background | `#ffffff` | `#0f172a` |
| Card | `#ffffff` | `#1e293b` |
| Border | `#e2e8f0` | `#334155` |
| Success | `#22c55e` | `#4ade80` |
| Warning | `#f59e0b` | `#fbbf24` |
| Destructive | `#ef4444` | `#f87171` |

### Espaçamento (8pt grid)

`4, 8, 12, 16, 24, 32, 48, 64`

### Tipografia

| Escala | Tamanho | Uso |
|--------|---------|-----|
| xs | 11 | Caption |
| sm | 13 | Texto pequeno |
| base | 15 | Corpo |
| lg | 17 | Subtítulo |
| xl | 19 | Título de seção |
| 2xl | 23 | Heading |
| 3xl | 29 | Título de página |
| 4xl | 36 | Display |

### Bordas

`sm: 6, md: 8, lg: 12, xl: 16, full: 9999`

---

## 🔒 Segurança

- **Autenticação**: JWT via cookies HttpOnly (`@react-native-cookies/cookies`)
- **Armazenamento seguro**: Expo SecureStore para dados sensíveis
- **CSRF**: Header `X-Requested-With: XMLHttpRequest`
- **Sanitização**: Input sanitization via `src/utils/security.ts`
- **Rate limiting**: Client-side throttle/debounce
- **OWASP Mobile**: Conforme seção 5 do `MOBILE_SPEC.md`

### O que NUNCA fazemos

- ❌ Armazenar tokens manualmente (cookies gerenciam tudo)
- ❌ Expor secrets ou API keys no código
- ❌ Logar dados sensíveis
- ❌ Usar HTTP em produção

---

## ♿ Acessibilidade

- Conformidade **WCAG AA**
- `accessibilityRole` e `accessibilityLabel` em todos os componentes interativos
- Contraste mínimo 4.5:1
- Touch targets mínimos 44×44px
- Suporte a **VoiceOver** (iOS) e **TalkBack** (Android)
- Dynamic Type scaling

---

## 📂 Estrutura de Dados

Tipos TypeScript completos em `src/types/`. Endpoints da API documentados na seção 17 do `MOBILE_SPEC.md`.

### Principais modelos

| Modelo | Descrição |
|--------|-----------|
| `MyQuiz` | Simulado (com metadados completos) |
| `Question` / `QuestionPlay` | Questão (admin / modo prova) |
| `Participation` | Participação em simulado |
| `GabaritoItem` | Item corrigido do gabarito |
| `AppNotification` | Notificação in-app |
| `Discipline` / `QuizNature` / `Banca` | Catálogo |

---

## 🔧 Troubleshooting

| Erro | Solução |
|------|---------|
| `Unable to resolve @react-native-cookies` | Rodar `npx expo prebuild --clean` |
| Cookies não persistem | Não use Expo Go; use `expo run:android` |
| CSRF 403 em POST | Verificar `X-Requested-With` header no `client.ts` |
| 401 em todas as chamadas | Backend offline ou URL errada no `.env` |
| Métro não carrega | `npx expo start --clear` |
| NativeWind não funciona | Verificar `babel.config.js` e `metro.config.js` |
| `Cannot find module '@/*'` | Verificar `tsconfig.json` paths |
| FlashList vazio | Confirmar que `data` é array (não `undefined`) |

---

## 📄 Licença

Proprietário — Todos os direitos reservados.

---

## 🤝 Contribuição

1. Leia `MOBILE_SPEC.md` integralmente
2. Siga a arquitetura documentada
3. Use `react-hook-form` + `zod` para formulários
4. Use `FlashList` (nunca `FlatList`) para listas longas
5. Teste em dispositivo físico antes de abrir PR
6. Mantenha conformidade WCAG AA

---

*Built with Expo SDK 52 • React Native 0.76 • TypeScript 5.3*
