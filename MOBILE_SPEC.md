# Quizzical Brain Builder — Especificação Completa do App Mobile

> **Destinatário:** Agente de IA responsável por construir o app mobile do zero.
> **Objetivo:** Criar um app React Native (Expo) bonito, robusto, seguro e performático que espelha todas as funcionalidades do sistema web, usando o **mesmo backend Django REST Framework** já existente, sem nenhuma modificação no servidor.
>
> Leia este documento inteiro antes de escrever qualquer linha de código.
> Ao fim de cada sprint, execute todos os testes descritos e corrija os erros antes de avançar.

---

## Sumário

1. [Visão Geral do Sistema](#1-visão-geral-do-sistema)
2. [Stack Tecnológica](#2-stack-tecnológica)
3. [Identidade Visual](#3-identidade-visual)
4. [Arquitetura do Projeto](#4-arquitetura-do-projeto)
5. [Autenticação e Segurança](#5-autenticação-e-segurança)
6. [API Client](#6-api-client)
7. [Sprint 1 — Fundação e Configuração](#sprint-1--fundação-e-configuração)
8. [Sprint 2 — Autenticação](#sprint-2--autenticação)
9. [Sprint 3 — Navegação e Dashboard](#sprint-3--navegação-e-dashboard)
10. [Sprint 4 — Simulados: Listagem e Descoberta](#sprint-4--simulados-listagem-e-descoberta)
11. [Sprint 5 — Fluxo de Participação](#sprint-5--fluxo-de-participação)
12. [Sprint 6 — Funcionalidades do Criador](#sprint-6--funcionalidades-do-criador)
13. [Sprint 7 — Funcionalidades de IA](#sprint-7--funcionalidades-de-ia)
14. [Sprint 8 — Admin](#sprint-8--admin)
15. [Sprint 9 — Perfil Completo](#sprint-9--perfil-completo)
16. [Sprint 10 — Polimento e Produção](#sprint-10--polimento-e-produção)
17. [Referência de Endpoints](#17-referência-de-endpoints)
18. [Modelos de Dados](#18-modelos-de-dados)
19. [Como Testar o App](#19-como-testar-o-app)

---

## 1. Visão Geral do Sistema

O Quizzical Brain Builder é uma plataforma de simulados para concursos públicos brasileiros. O backend já está 100% implementado em Django REST Framework. O mobile consumirá exatamente os mesmos endpoints que o frontend web.

### Funcionalidades Principais

| Feature            | Descrição                                                             |
| ------------------ | --------------------------------------------------------------------- |
| Autenticação       | Login email/senha + Google OAuth, JWT via cookies HttpOnly            |
| Simulados          | CRUD, criação manual, criação com IA, participação, ranking, gabarito |
| Banco de Perguntas | CRUD de questões com opções, importação via IA (PDF/DOCX)             |
| Meus Simulados     | Lista de simulados próprios + incorporados por atalho                 |
| Notificações       | In-app, convites, alertas de encerramento                             |
| Convites           | Envio/recebimento de convites por e-mail                              |
| Perfil             | Dados pessoais, formações, certificações, idiomas                     |
| Admin              | CRUD de disciplinas, naturezas, tags, bancas, usuários, avisos        |
| Feedback IA        | Chat pós-simulado com análise de desempenho                           |

### URLs do Backend

```
Desenvolvimento:  http://localhost:8001
Base da API:      /api/simulados/
Auth:             /api/accounts/
```

---

## 2. Stack Tecnológica

### Dependências Principais

```json
{
  "expo": "~52.0.0",
  "expo-router": "~4.0.0",
  "react-native": "0.76.x",
  "typescript": "^5.3.0",
  "@react-native-cookies/cookies": "^6.2.1",
  "nativewind": "^4.0.0",
  "tailwindcss": "^3.4.0",
  "zustand": "^4.5.0",
  "@tanstack/react-query": "^5.0.0",
  "react-hook-form": "^7.50.0",
  "zod": "^3.22.0",
  "@hookform/resolvers": "^3.3.0",
  "expo-secure-store": "~13.0.0",
  "expo-notifications": "~0.29.0",
  "expo-font": "~12.0.0",
  "expo-image": "~2.0.0",
  "expo-document-picker": "~12.0.0",
  "expo-image-picker": "~15.0.0",
  "expo-linking": "~6.3.0",
  "expo-constants": "~17.0.0",
  "react-native-reanimated": "~3.10.0",
  "react-native-gesture-handler": "~2.20.0",
  "react-native-safe-area-context": "4.12.0",
  "react-native-screens": "~4.4.0",
  "react-native-svg": "15.8.0",
  "@gorhom/bottom-sheet": "^4.6.0",
  "lucide-react-native": "^0.400.0",
  "react-native-flash-message": "^0.4.2",
  "date-fns": "^3.6.0",
  "@shopify/flash-list": "^1.7.0",
  "react-native-mmkv": "^3.0.0"
}
```

### Por que estas escolhas

- **Expo + Expo Router**: file-based routing igual ao Next.js App Router; gera iOS + Android de uma vez
- **NativeWind v4**: TailwindCSS no RN — mesma linguagem de estilos do web
- **@react-native-cookies/cookies**: gerencia os cookies HttpOnly automaticamente; zero mudanças no backend
- **Zustand**: state management leve, sem boilerplate
- **@tanstack/react-query**: cache + revalidação, mesma lib usada no web
- **@gorhom/bottom-sheet**: substitui os Dialogs/Sheets do shadcn/ui no mobile
- **FlashList**: lista performática (substitui FlatList — até 10x mais rápido)
- **react-native-reanimated**: animações nativas (60fps) sem sacrificar performance

---

## 3. Identidade Visual

### Paleta de Cores

Importar EXATAMENTE estas cores do design web (variáveis CSS mapeadas para React Native):

```typescript
// src/constants/colors.ts
export const Colors = {
  light: {
    primary: '#6366f1', // indigo-500 (cor principal do sistema)
    primaryForeground: '#ffffff',
    secondary: '#f1f5f9', // slate-100
    secondaryForeground: '#0f172a',
    accent: '#8b5cf6', // violet-500
    accentForeground: '#ffffff',
    background: '#ffffff',
    foreground: '#0f172a', // slate-900
    card: '#ffffff',
    cardForeground: '#0f172a',
    border: '#e2e8f0', // slate-200
    input: '#e2e8f0',
    muted: '#f8fafc', // slate-50
    mutedForeground: '#64748b', // slate-500
    destructive: '#ef4444', // red-500
    destructiveForeground: '#ffffff',
    success: '#22c55e', // green-500
    warning: '#f59e0b', // amber-500
    correct: '#22c55e',
    incorrect: '#ef4444',
    ring: '#6366f1',
  },
  dark: {
    primary: '#818cf8', // indigo-400
    primaryForeground: '#1e1b4b',
    secondary: '#1e293b', // slate-800
    secondaryForeground: '#f8fafc',
    accent: '#a78bfa', // violet-400
    accentForeground: '#1e1b4b',
    background: '#0f172a', // slate-900
    foreground: '#f8fafc',
    card: '#1e293b', // slate-800
    cardForeground: '#f8fafc',
    border: '#334155', // slate-700
    input: '#334155',
    muted: '#1e293b',
    mutedForeground: '#94a3b8', // slate-400
    destructive: '#f87171', // red-400
    destructiveForeground: '#1e1b4b',
    success: '#4ade80', // green-400
    warning: '#fbbf24', // amber-400
    correct: '#4ade80',
    incorrect: '#f87171',
    ring: '#818cf8',
  },
};
```

### Tipografia

```typescript
// src/constants/typography.ts
export const Typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 19,
    '2xl': 23,
    '3xl': 29,
    '4xl': 36,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};
```

### Raios de Borda e Sombras

```typescript
// src/constants/theme.ts
export const Theme = {
  radius: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
  },
};
```

### Componentes UI Base

Criar todos os componentes base em `src/components/ui/`. Eles devem seguir a mesma API dos componentes shadcn/ui do web, adaptados para RN.

---

## 4. Arquitetura do Projeto

```
mobile/                                  ← raiz do projeto Expo
├── app/                                 ← Expo Router (file-based routing)
│   ├── _layout.tsx                      ← RootLayout: providers + splash
│   ├── index.tsx                        ← Redirect para (auth)/login ou (tabs)/
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   ├── forgot-password.tsx
│   │   └── reset-password.tsx
│   ├── (tabs)/                          ← Bottom tab navigator
│   │   ├── _layout.tsx                  ← TabBar configuration
│   │   ├── index.tsx                    ← Dashboard
│   │   ├── simulados/
│   │   │   ├── index.tsx                ← Meus Simulados
│   │   │   └── disponiveis.tsx          ← Descoberta pública
│   │   ├── notificacoes.tsx
│   │   └── perfil/
│   │       ├── index.tsx
│   │       └── editar.tsx
│   ├── simulados/
│   │   ├── criar.tsx
│   │   ├── [id]/
│   │   │   ├── informacoes.tsx
│   │   │   ├── editar.tsx
│   │   │   ├── participar.tsx
│   │   │   ├── gabarito/[participationId].tsx
│   │   │   ├── ranking.tsx
│   │   │   ├── feedback.tsx
│   │   │   └── convites.tsx
│   ├── admin/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── usuarios.tsx
│   │   ├── disciplinas.tsx
│   │   ├── tipos.tsx
│   │   ├── perguntas.tsx
│   │   ├── tags.tsx
│   │   ├── bancas.tsx
│   │   └── avisos.tsx
│   └── convites.tsx
├── src/
│   ├── components/
│   │   ├── ui/                          ← Componentes base
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── Switch.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Checkbox.tsx
│   │   │   ├── Separator.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── BottomSheet.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx               ← Stack header customizado
│   │   │   └── TabBar.tsx               ← Bottom tab bar customizado
│   │   ├── quiz/
│   │   │   ├── QuizCard.tsx
│   │   │   ├── QuizActionsSheet.tsx
│   │   │   ├── ParticipationConfirmSheet.tsx
│   │   │   ├── ShareSheet.tsx
│   │   │   ├── IncorporateButton.tsx
│   │   │   └── ranking/
│   │   ├── admin/
│   │   │   ├── CatalogSheet.tsx
│   │   │   └── DeleteConfirmSheet.tsx
│   │   └── notifications/
│   │       └── NotificationItem.tsx
│   ├── constants/
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── theme.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useColorScheme.ts
│   │   ├── useNotifications.ts
│   │   └── useDebounce.ts
│   ├── store/
│   │   ├── authStore.ts                 ← Zustand: user, profile, roles
│   │   ├── themeStore.ts                ← Zustand: light/dark/system
│   │   └── notificationStore.ts
│   ├── api/
│   │   ├── client.ts                    ← Fetch wrapper com cookie handling
│   │   ├── auth.ts
│   │   ├── simulados.ts
│   │   ├── questions.ts
│   │   ├── participation.ts
│   │   ├── notifications.ts
│   │   ├── catalog.ts
│   │   ├── profile.ts
│   │   └── admin.ts
│   ├── types/
│   │   ├── auth.ts
│   │   ├── quiz.ts
│   │   ├── question.ts
│   │   ├── participation.ts
│   │   ├── notification.ts
│   │   └── catalog.ts
│   └── utils/
│       ├── date.ts
│       ├── format.ts
│       └── validation.ts
├── assets/
│   ├── images/
│   │   ├── icon.png
│   │   ├── splash.png
│   │   └── adaptive-icon.png
│   └── fonts/
├── tailwind.config.js
├── babel.config.js
├── tsconfig.json
└── app.json
```

---

## 5. Autenticação e Segurança

### Estratégia de Cookies (sem mudança no backend)

O backend Django usa cookies HttpOnly (`access_token` + `refresh_token`). O pacote `@react-native-cookies/cookies` gerencia esses cookies automaticamente, igual a um browser. **Nunca** armazene tokens manualmente.

```typescript
// src/api/client.ts
import CookieManager from '@react-native-cookies/cookies';
import { Platform } from 'react-native';

const BASE_URL = __DEV__ ? 'http://localhost:8001/api' : 'https://SEU_DOMINIO/api';

// Configurar cookie manager
CookieManager.setFromResponse(BASE_URL, '');

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const cookies = await CookieManager.get(BASE_URL);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v.value}`)
    .join('; ');

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest', // marca como AJAX (CSRF bypass em Django)
      Cookie: cookieHeader,
      ...options.headers,
    },
    credentials: 'include',
  });

  // Capturar cookies da resposta e persistir
  const setCookieHeader = response.headers.get('set-cookie');
  if (setCookieHeader) {
    await CookieManager.setFromResponse(BASE_URL, setCookieHeader);
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Erro desconhecido' }));
    throw new ApiError(response.status, error.detail || JSON.stringify(error));
  }

  if (response.status === 204) return null as T;
  return response.json();
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
```

### CSRF Protection

Django usa CSRF para mutações (POST/PATCH/DELETE). Configure o middleware no backend para aceitar `X-Requested-With: XMLHttpRequest` (já enviado acima) OU adicione `CSRF_TRUSTED_ORIGINS` com o domínio do app. Para desenvolvimento, adicionar ao `settings.py`:

```python
# Já deve estar no settings.py do backend para suportar mobile:
CSRF_COOKIE_HTTPONLY = False  # para que o JS possa ler o csrftoken
# OU use SessionAuthentication sem CSRF (o backend já usa JWT via cookies)
```

**Nota:** Como o backend usa JWT (não Session), o CSRF está desabilitado por padrão no DRF com JWT authentication. Apenas confirme que `DEFAULT_AUTHENTICATION_CLASSES` inclui `JWTAuthentication`.

### Proteção de Rotas

```typescript
// app/(tabs)/_layout.tsx
import { useAuthStore } from '@/store/authStore';
import { Redirect } from 'expo-router';

export default function TabsLayout() {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return <SplashScreen />;
  if (!user) return <Redirect href="/(auth)/login" />;
  return <Tabs />;
}
```

### Roles e Permissões

```typescript
// src/hooks/useAuth.ts
export function useAuth() {
  const { user, profile, roles } = useAuthStore();
  return {
    user,
    profile,
    roles,
    isAdmin: roles.includes('admin'),
    isCreator: roles.includes('creator') || roles.includes('admin'),
    isParticipant: roles.includes('participant'),
  };
}
```

---

## 6. API Client

### Módulo de Simulados

```typescript
// src/api/simulados.ts
import { apiRequest } from './client';

export const SimuladosAPI = {
  list: () => apiRequest('/simulados/'),
  meus: () => apiRequest('/simulados/meus/'),
  disponiveis: (params?: { q?: string; page?: number }) =>
    apiRequest(
      `/simulados/?status=published&visibility=public&${new URLSearchParams(params as any)}`,
    ),
  detail: (id: string) => apiRequest(`/simulados/${id}/`),
  stats: () => apiRequest('/simulados/stats/'),
  create: (data: QuizCreatePayload) =>
    apiRequest('/simulados/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<QuizPatchPayload>) =>
    apiRequest(`/simulados/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest(`/simulados/${id}/`, { method: 'DELETE' }),
  incorporate: (id: string) => apiRequest(`/simulados/${id}/incorporar/`, { method: 'POST' }),
  removeIncorporated: (id: string) =>
    apiRequest(`/simulados/${id}/remover-incorporado/`, { method: 'DELETE' }),
  ranking: (id: string) => apiRequest(`/simulados/${id}/ranking/`),
  og: (id: string) => apiRequest(`/simulados/${id}/og/`),
};
```

### React Query Setup

```typescript
// app/_layout.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status === 401) return false;
        return failureCount < 2;
      },
    },
  },
});
```

---

## Sprint 1 — Fundação e Configuração

**Objetivo:** Criar o projeto Expo do zero com toda a infraestrutura base funcionando: navegação, tema, autenticação stub, API client e componentes UI primitivos.

**Duração estimada:** 1-2 dias

---

### Task 1.1 — Inicializar Projeto Expo

**Arquivo:** raiz do projeto

**Comandos:**

```bash
# Na raiz do repo (um nível acima de /front e /back)
npx create-expo-app mobile --template expo-template-blank-typescript
cd mobile

# Instalar dependências principais
npx expo install expo-router react-native-safe-area-context react-native-screens \
  expo-constants expo-linking expo-font expo-image expo-secure-store \
  expo-notifications expo-document-picker expo-image-picker

npm install nativewind tailwindcss react-native-reanimated react-native-gesture-handler \
  @react-native-cookies/cookies @tanstack/react-query zustand \
  react-hook-form zod @hookform/resolvers \
  lucide-react-native react-native-svg @shopify/flash-list \
  @gorhom/bottom-sheet react-native-flash-message \
  date-fns react-native-mmkv
```

**Configurar `app.json`:**

```json
{
  "expo": {
    "name": "Quizzical Brain Builder",
    "slug": "quizzical-brain-builder",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "quizzical",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/images/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#6366f1"
    },
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.quizzical.brainbuilder",
      "infoPlist": {
        "NSCameraUsageDescription": "Para selecionar avatar de perfil",
        "NSPhotoLibraryUsageDescription": "Para selecionar avatar de perfil"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#6366f1"
      },
      "package": "com.quizzical.brainbuilder"
    },
    "plugins": [
      "expo-router",
      ["expo-notifications", { "icon": "./assets/images/icon.png" }],
      "@react-native-cookies/cookies"
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

**Configurar `tailwind.config.js`:**

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366f1',
          foreground: '#ffffff',
        },
        accent: {
          DEFAULT: '#8b5cf6',
          foreground: '#ffffff',
        },
      },
    },
  },
  plugins: [],
};
```

**Configurar `babel.config.js`:**

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

**Configurar `tsconfig.json`:**

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

### Task 1.2 — Tema e Contexto de Cor

**Arquivo:** `src/store/themeStore.ts`

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'theme-storage' });

const mmkvStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => storage.set(name, value),
  removeItem: (name: string) => storage.delete(name),
};

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeStore {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => set({ mode }),
    }),
    { name: 'theme', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
```

**Arquivo:** `src/hooks/useColorScheme.ts`

```typescript
import { useColorScheme as useRNColorScheme } from 'react-native';
import { useThemeStore } from '@/store/themeStore';
import { Colors } from '@/constants/colors';

export function useColorScheme() {
  const systemScheme = useRNColorScheme() ?? 'light';
  const { mode } = useThemeStore();
  const scheme = mode === 'system' ? systemScheme : mode;
  return { scheme, colors: Colors[scheme], isDark: scheme === 'dark' };
}
```

---

### Task 1.3 — Componentes UI Primitivos

Criar os seguintes componentes em `src/components/ui/`. Todos devem:

- Aceitar `className` prop (NativeWind)
- Respeitar o tema atual (light/dark)
- Seguir a mesma API e aparência dos componentes shadcn/ui do web

**`src/components/ui/Button.tsx`**

```typescript
import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  className?: string;
  textClassName?: string;
}

export function Button({
  children, variant = 'default', size = 'md',
  loading, disabled, onPress, className, textClassName,
}: ButtonProps) {
  const { colors } = useColorScheme();
  const isDisabled = disabled || loading;

  const baseStyles = 'flex-row items-center justify-center rounded-lg';
  const sizeStyles = { sm: 'px-3 py-1.5', md: 'px-4 py-2.5', lg: 'px-6 py-3.5' };
  const variantStyles = {
    default:     'bg-primary',
    outline:     'border border-border bg-transparent',
    ghost:       'bg-transparent',
    destructive: 'bg-destructive',
    secondary:   'bg-secondary',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={cn(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        isDisabled && 'opacity-50',
        className,
      )}
    >
      {loading && <ActivityIndicator size="small" color={colors.primaryForeground} className="mr-2" />}
      {typeof children === 'string' ? (
        <Text className={cn(
          'font-semibold',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base',
          variant === 'outline' || variant === 'ghost' ? 'text-foreground' : 'text-primary-foreground',
          textClassName,
        )}>
          {children}
        </Text>
      ) : children}
    </Pressable>
  );
}
```

**`src/components/ui/Input.tsx`**

```typescript
import { TextInput, Text, View } from 'react-native';
import { cn } from '@/utils/cn';
import { useColorScheme } from '@/hooks/useColorScheme';

interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  className?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  const { colors } = useColorScheme();
  return (
    <View className="gap-1.5">
      {label && <Text className="text-sm font-medium text-foreground">{label}</Text>}
      <TextInput
        className={cn(
          'border border-input rounded-lg px-3 py-2.5 text-base text-foreground bg-background',
          error && 'border-destructive',
          className,
        )}
        placeholderTextColor={colors.mutedForeground}
        {...props}
      />
      {error && <Text className="text-xs text-destructive">{error}</Text>}
    </View>
  );
}
```

**`src/components/ui/Card.tsx`**

```typescript
import { View } from 'react-native';
import { cn } from '@/utils/cn';

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <View className={cn('bg-card rounded-xl border border-border p-4', className)}>
      {children}
    </View>
  );
}
```

**`src/components/ui/Badge.tsx`**

```typescript
import { Text, View } from 'react-native';
import { cn } from '@/utils/cn';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';

export function Badge({ children, variant = 'default', className }: {
  children: string;
  variant?: BadgeVariant;
  className?: string;
}) {
  const variants: Record<BadgeVariant, string> = {
    default:     'bg-primary',
    secondary:   'bg-secondary',
    destructive: 'bg-destructive',
    outline:     'border border-border bg-transparent',
    success:     'bg-success/20',
    warning:     'bg-warning/20',
  };
  const textVariants: Record<BadgeVariant, string> = {
    default:     'text-primary-foreground',
    secondary:   'text-secondary-foreground',
    destructive: 'text-destructive-foreground',
    outline:     'text-foreground',
    success:     'text-success',
    warning:     'text-warning',
  };
  return (
    <View className={cn('rounded-full px-2.5 py-0.5', variants[variant], className)}>
      <Text className={cn('text-xs font-semibold', textVariants[variant])}>{children}</Text>
    </View>
  );
}
```

**`src/components/ui/Skeleton.tsx`**

```typescript
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { useEffect } from 'react';
import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.4, { duration: 800, easing: Easing.ease }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={style} className={cn('bg-muted rounded-md', className)} />;
}
```

**`src/utils/cn.ts`**

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

### Task 1.4 — API Client e Tipos Base

**Arquivo:** `src/api/client.ts` (implementação completa conforme seção 5)

**Arquivo:** `src/types/quiz.ts`

```typescript
export interface MyQuiz {
  id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'published';
  visibility: 'public' | 'private';
  is_active: boolean;
  question_count: number;
  total_points: number;
  nature_name: string | null;
  nature_color: string | null;
  banca_name: string | null;
  banca_sigla: string | null;
  cargo: string;
  orgao: string;
  scoring_mode: 'standard' | 'negative';
  time_limit_minutes: number | null;
  allowed_attempts: number | null;
  start_date: string | null;
  end_date: string | null;
  is_indeterminate: boolean;
  creator_id: string;
  creator_name: string | null;
  disciplines: { discipline_id: string; discipline_name: string; question_count: number }[];
  localities: Locality[];
  invite_code: string | null;
  share_url: string | null;
  origin: 'mine' | 'incorporated';
  shortcut_id: string | null;
  my_last_participation: {
    id: string;
    score: number;
    percentage: number;
    finished_at: string;
  } | null;
  my_attempts_used: number;
  created_at: string;
}

export interface Locality {
  id: string;
  state_code: string;
  state_name: string;
  city_name: string;
  immediate_vacancies: number;
  reserve_vacancies: number;
  scope_type: 'nacional' | 'estadual' | 'municipal';
  scope_type_display: string;
}
```

**Arquivo:** `src/types/auth.ts`

```typescript
export interface User {
  id: string;
  email: string;
  username: string;
}

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  cpf: string | null;
  phone: string | null;
  avatar_url: string | null;
  birth_date: string | null;
  city: string | null;
  state: string | null;
  is_mesario: boolean;
  is_jurado: boolean;
  is_military: boolean;
  pcd: boolean;
  raca_cor: string | null;
  education_level: string | null;
}

export type UserRole = 'admin' | 'creator' | 'participant';

export interface AuthState {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  isLoading: boolean;
}
```

---

### Task 1.5 — Auth Store e Root Layout

**Arquivo:** `src/store/authStore.ts`

```typescript
import { create } from 'zustand';
import { User, Profile, UserRole } from '@/types/auth';
import { apiRequest } from '@/api/client';
import CookieManager from '@react-native-cookies/cookies';

interface AuthStore {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  isLoading: boolean;
  loadMe: () => Promise<void>;
  setAuth: (user: User, profile: Profile, roles: UserRole[]) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  roles: [],
  isLoading: true,

  loadMe: async () => {
    try {
      const data = await apiRequest<{ user: User; profile: Profile; roles: UserRole[] }>(
        '/accounts/me/',
      );
      set({ user: data.user, profile: data.profile, roles: data.roles, isLoading: false });
    } catch {
      set({ user: null, profile: null, roles: [], isLoading: false });
    }
  },

  setAuth: (user, profile, roles) => set({ user, profile, roles, isLoading: false }),

  clearAuth: async () => {
    await CookieManager.clearAll();
    set({ user: null, profile: null, roles: [], isLoading: false });
  },
}));
```

**Arquivo:** `app/_layout.tsx`

```typescript
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FlashMessage from 'react-native-flash-message';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import '../global.css'; // NativeWind

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});

export default function RootLayout() {
  const { loadMe } = useAuthStore();
  useEffect(() => { loadMe(); }, []);

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <Stack screenOptions={{ headerShown: false }} />
          <FlashMessage position="top" />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

**Arquivo:** `app/index.tsx` (redirect inicial)

```typescript
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { user, isLoading } = useAuthStore();
  if (isLoading) return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
  return <Redirect href={user ? '/(tabs)/' : '/(auth)/login'} />;
}
```

---

### Task 1.6 — Bottom Tab Navigator

**Arquivo:** `app/(tabs)/_layout.tsx`

```typescript
import { Tabs, Redirect } from 'expo-router';
import { Home, BookOpen, Globe, Bell, User } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useNotificationStore } from '@/store/notificationStore';

export default function TabsLayout() {
  const { user, isLoading } = useAuthStore();
  const { colors } = useColorScheme();
  const { unreadCount } = useNotificationStore();

  if (isLoading) return null;
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: 4,
          height: 60,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="simulados"
        options={{ title: 'Simulados', tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="disponiveis"
        options={{ title: 'Descobrir', tabBarIcon: ({ color, size }) => <Globe color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="notificacoes"
        options={{
          title: 'Notificações',
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tabs>
  );
}
```

---

### Testes do Sprint 1

Ao finalizar todas as tasks acima, execute:

```bash
# Iniciar o app
npx expo start

# Em um emulador Android ou dispositivo iOS:
# 1. Verificar que a tela de loading (ActivityIndicator) aparece brevemente
# 2. Verificar que redireciona para /login (usuario não autenticado)
# 3. Verificar que o tema claro/escuro funciona (mudar nas configurações do dispositivo)
# 4. Verificar que nenhuma crash ocorre no startup
# 5. Verificar que o TypeScript não tem erros: npx tsc --noEmit
# 6. Verificar que o NativeWind está funcionando (classes Tailwind aplicadas)
```

**Erros comuns e soluções:**

| Erro                                                          | Solução                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `Unable to resolve module @react-native-cookies/cookies`      | `npx expo install @react-native-cookies/cookies` + rebuild                      |
| `Cannot read property 'value' of undefined` em cookie parsing | Verificar se o backend está rodando e respondendo                               |
| `nativewind: className is not working`                        | Verificar `babel.config.js` e `global.css` import no `_layout.tsx`              |
| `Cannot find module '@/*'`                                    | Verificar `tsconfig.json` paths + `babel.config.js`                             |
| `Reanimated plugin not found`                                 | `plugins: ['react-native-reanimated/plugin']` deve ser o ÚLTIMO plugin no babel |

---

## Sprint 2 — Autenticação

**Objetivo:** Implementar todos os fluxos de autenticação: login, registro, recuperação de senha e Google OAuth.

---

### Task 2.1 — Tela de Login

**Arquivo:** `app/(auth)/login.tsx`

```typescript
'use client'; // não necessário em RN, mas boa prática de documentação
import { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, Pressable, Image
} from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { showMessage } from 'react-native-flash-message';
import { Eye, EyeOff, Brain } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiRequest } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { useColorScheme } from '@/hooks/useColorScheme';

const schema = z.object({
  email:    z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
});
type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const { loadMe } = useAuthStore();
  const { colors } = useColorScheme();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await apiRequest('/accounts/login/', {
        method: 'POST',
        body: JSON.stringify({ email: data.email, password: data.password }),
      });
      await loadMe();
      router.replace('/(tabs)/');
    } catch (err: any) {
      showMessage({
        message: 'Erro ao fazer login',
        description: err.message || 'Verifique suas credenciais',
        type: 'danger',
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="flex-1 justify-center px-6 py-12">
        {/* Logo */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-primary items-center justify-center mb-4">
            <Brain size={32} color="#fff" />
          </View>
          <Text className="text-3xl font-bold text-foreground">Quizzical</Text>
          <Text className="text-muted-foreground text-base mt-1">Brain Builder</Text>
        </View>

        {/* Card */}
        <View className="bg-card rounded-2xl p-6 border border-border gap-4">
          <Text className="text-2xl font-bold text-foreground">Entrar</Text>
          <Text className="text-muted-foreground">Digite suas credenciais para acessar</Text>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="E-mail"
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <View className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">Senha</Text>
                <View className="relative">
                  <Input
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                    value={value}
                    onChangeText={onChange}
                    error={errors.password?.message}
                    className="pr-12"
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3"
                  >
                    {showPassword
                      ? <EyeOff size={20} color={colors.mutedForeground} />
                      : <Eye size={20} color={colors.mutedForeground} />}
                  </Pressable>
                </View>
              </View>
            )}
          />

          <Link href="/(auth)/forgot-password" asChild>
            <Pressable className="self-end">
              <Text className="text-sm text-primary font-medium">Esqueceu a senha?</Text>
            </Pressable>
          </Link>

          <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} size="lg">
            Entrar
          </Button>
        </View>

        {/* Rodapé */}
        <View className="flex-row justify-center mt-6">
          <Text className="text-muted-foreground">Não tem conta? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text className="text-primary font-semibold">Criar conta</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
```

---

### Task 2.2 — Tela de Cadastro

**Arquivo:** `app/(auth)/register.tsx`

Campos: nome, e-mail, senha, confirmação de senha.

```typescript
const schema = z
  .object({
    first_name: z.string().min(2, 'Nome muito curto'),
    last_name: z.string().min(2, 'Sobrenome muito curto'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Senhas não coincidem',
    path: ['confirm'],
  });

// POST /accounts/register/
// Body: { email, password, first_name, last_name }
// Após sucesso → POST /accounts/login/ → loadMe() → router.replace('/(tabs)/')
```

Layout idêntico ao login: logo no topo, card com formulário, link para login.

---

### Task 2.3 — Recuperação de Senha

**Arquivo:** `app/(auth)/forgot-password.tsx`

```typescript
// POST /accounts/forgot-password/
// Body: { email }
// Sucesso: exibir mensagem "E-mail enviado com instruções"
// Mostrar botão "Voltar para login"
```

**Arquivo:** `app/(auth)/reset-password.tsx`

```typescript
// Receber token via deep link: quizzical://reset-password?token=XXX
// POST /accounts/reset-password/
// Body: { token, password, password_confirm }
// Usar expo-linking para capturar o token da URL
```

---

### Task 2.4 — Proteção de Rotas e Layout Auth

**Arquivo:** `app/(auth)/_layout.tsx`

```typescript
import { Stack, Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function AuthLayout() {
  const { user } = useAuthStore();
  if (user) return <Redirect href="/(tabs)/" />;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    />
  );
}
```

---

### Task 2.5 — Logout e Sessão Persistente

**Arquivo:** `src/api/auth.ts`

```typescript
import { apiRequest } from './client';
import CookieManager from '@react-native-cookies/cookies';
import { useAuthStore } from '@/store/authStore';

export async function logout() {
  try {
    await apiRequest('/accounts/logout/', { method: 'POST' });
  } finally {
    await CookieManager.clearAll();
    useAuthStore.getState().clearAuth();
  }
}
```

No `app/_layout.tsx`, ao abrir o app, chamar `loadMe()` que valida os cookies existentes automaticamente. Se retornar 401, `clearAuth()` é chamado e o usuário vai para login.

---

### Testes do Sprint 2

```
1. Testar login com email/senha corretos → deve ir para Dashboard
2. Testar login com credenciais erradas → deve mostrar Flash message de erro
3. Testar registro de novo usuário → deve criar conta e fazer login
4. Testar recuperação de senha → deve enviar e-mail (verificar no backend)
5. Testar logout → deve limpar cookies e ir para login
6. Fechar e reabrir o app após login → deve manter sessão (cookies persistentes)
7. Testar acesso direto a /(tabs)/ sem estar logado → deve redirecionar para login
8. Verificar deep link quizzical://reset-password?token=XXX (usar Expo Go ou build)
```

**Erros comuns:**

| Erro                                | Solução                                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 401 em todas as chamadas após login | Verificar se o CookieManager está configurado com a URL correta do backend                                                            |
| Cookies não persistindo             | `@react-native-cookies/cookies` requer build nativo; não funciona em Expo Go puro — usar `npx expo run:android` ou `npx expo run:ios` |
| CSRF 403 em POST                    | Verificar que `X-Requested-With: XMLHttpRequest` está no header                                                                       |
| Formulário não valida               | Verificar `zodResolver` e que o schema está correto                                                                                   |

---

## Sprint 3 — Navegação e Dashboard

**Objetivo:** Dashboard com KPIs, menu lateral/perfil, notificações e configurações.

---

### Task 3.1 — Tela Dashboard (Home)

**Arquivo:** `app/(tabs)/index.tsx`

Exibir:

- Saudação personalizada com nome do usuário
- Cards de KPI: Total de simulados criados, participações, score médio
- Botão "Criar Simulado" (se creator/admin)
- Botão "Descobrir Simulados"
- Lista resumida dos últimos simulados (3 itens)
- Ações rápidas (admin)

**API:**

```typescript
// GET /api/simulados/stats/
// Retorna: { total_quizzes, total_participations, total_questions, avg_score }

// GET /api/simulados/meus/ (primeiros 3)
```

**Layout:**

```typescript
<SafeAreaView className="flex-1 bg-background">
  <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 gap-4">
    {/* Header com avatar */}
    <View className="flex-row items-center justify-between">
      <View>
        <Text className="text-muted-foreground text-sm">Olá,</Text>
        <Text className="text-2xl font-bold text-foreground">{profile?.first_name}</Text>
      </View>
      <Pressable onPress={() => router.push('/(tabs)/perfil')}>
        <Avatar url={profile?.avatar_url} name={profile?.full_name} size={44} />
      </Pressable>
    </View>

    {/* KPI Cards — grid 2x2 */}
    <View className="flex-row flex-wrap gap-3">
      <KPICard title="Simulados" value={stats?.total_quizzes} icon={BookOpen} />
      <KPICard title="Participações" value={stats?.total_participations} icon={Users} />
    </View>

    {/* Botões de ação */}
    {isCreator && (
      <Button onPress={() => router.push('/simulados/criar')} className="w-full">
        + Criar Simulado
      </Button>
    )}

    {/* Meus últimos simulados */}
    <Text className="text-lg font-semibold text-foreground">Meus Simulados</Text>
    {meusSimilados.slice(0, 3).map(quiz => <QuizCard key={quiz.id} quiz={quiz} compact />)}
    <Button variant="outline" onPress={() => router.push('/(tabs)/simulados')}>
      Ver todos
    </Button>
  </ScrollView>
</SafeAreaView>
```

---

### Task 3.2 — Header Global Customizado

**Arquivo:** `src/components/layout/Header.tsx`

```typescript
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useNotificationStore } from '@/store/notificationStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function Header({ title, showBack = true, rightAction }: HeaderProps) {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center px-4 py-3 bg-card border-b border-border"
      style={{ paddingTop: insets.top + 8 }}
    >
      {showBack && (
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <ArrowLeft size={22} color={colors.foreground} />
        </Pressable>
      )}
      <Text className="flex-1 text-lg font-semibold text-foreground" numberOfLines={1}>
        {title}
      </Text>
      {rightAction}
    </View>
  );
}
```

---

### Task 3.3 — Notificações

**Arquivo:** `src/store/notificationStore.ts`

```typescript
import { create } from 'zustand';
import { apiRequest } from '@/api/client';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  loadNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  loadNotifications: async () => {
    const data = await apiRequest<{ results: Notification[]; count: number }>(
      '/simulados/notifications/',
    );
    const notifs = data.results ?? (data as any);
    set({
      notifications: notifs,
      unreadCount: notifs.filter((n: Notification) => !n.is_read).length,
    });
  },

  markRead: async (id) => {
    await apiRequest(`/simulados/notifications/${id}/read/`, { method: 'POST' });
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  markAllRead: async () => {
    await apiRequest('/simulados/notifications/read-all/', { method: 'POST' });
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));
  },

  deleteNotification: async (id) => {
    await apiRequest(`/simulados/notifications/${id}/`, { method: 'DELETE' });
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
      unreadCount: s.notifications.find((n) => n.id === id && !n.is_read)
        ? s.unreadCount - 1
        : s.unreadCount,
    }));
  },
}));
```

**Arquivo:** `app/(tabs)/notificacoes.tsx`

```typescript
// Lista de notificações com FlashList
// Ícone diferente por tipo de notificação
// Swipe para deletar (react-native-gesture-handler)
// Botão "Marcar todas como lidas"
// Ao pressionar, navegar para link se existir
// Pull-to-refresh

// Tipos de notificação e ícones correspondentes:
const typeIcons = {
  quiz_invite: { icon: Mail, color: 'primary' },
  invite_accepted: { icon: Check, color: 'success' },
  invite_declined: { icon: X, color: 'destructive' },
  quiz_finished: { icon: Trophy, color: 'warning' },
  quiz_status: { icon: Info, color: 'primary' },
  quiz_ending_72h: { icon: Clock, color: 'warning' },
  quiz_ending_24h: { icon: AlertTriangle, color: 'destructive' },
  ranking_drop: { icon: TrendingDown, color: 'destructive' },
  performance_agent: { icon: BarChart, color: 'primary' },
};
```

---

### Task 3.4 — Tela de Perfil (Visualização)

**Arquivo:** `app/(tabs)/perfil/index.tsx`

```typescript
// Mostrar: avatar, nome completo, e-mail, roles (badges)
// Seções colapsáveis: Dados pessoais, Formações, Certificações, Idiomas
// Botão "Editar Perfil"
// Botão "Configurações" (tema, notificações)
// Botão "Sair" (logout)
// GET /accounts/me/ → profile + roles

// Layout:
// Header com foto de perfil grande centralizada
// Nome + email abaixo
// Badges de roles (Admin, Criador, Participante)
// Cards de seção com dados resumidos
// Bottom: botão Logout vermelho
```

---

### Task 3.5 — Configurações

**Arquivo:** `app/(tabs)/perfil/configuracoes.tsx`

```typescript
// - Tema: Claro / Escuro / Sistema (radio group)
// - Notificações: toggle para habilitar/desabilitar push
// - Sobre: versão do app, links (política de privacidade, termos)
// - Armazenamento: botão "Limpar cache"
```

---

### Testes do Sprint 3

```
1. Dashboard carrega stats e lista de simulados
2. Navegar entre as 5 tabs sem crash
3. Notificações carregam e o badge de contagem aparece
4. Marcar notificação como lida → badge diminui
5. Deletar notificação → remove da lista
6. Tela de perfil mostra dados corretos do usuário logado
7. Logout funciona e vai para login
8. Troca de tema aplica cores em tempo real
9. Pull-to-refresh funciona em todas as listas
10. Header com back button funciona em todas as telas aninhadas
```

---

## Sprint 4 — Simulados: Listagem e Descoberta

**Objetivo:** Implementar as telas de listagem de simulados (meus + descoberta pública) com busca, filtros e card de ação.

---

### Task 4.1 — Meus Simulados

**Arquivo:** `app/(tabs)/simulados/index.tsx`

```typescript
// GET /api/simulados/meus/
// Retorna: MyQuiz[] (origin: 'mine' | 'incorporated')

// Filtros: Todos | Meus | Incorporados
// Busca: campo de texto filtra por título, cargo, orgão
// Ordenação: mais recente, mais antigo, A-Z

// Cada card mostra:
// - Título do simulado
// - Natureza (badge colorido com nature_color)
// - Cargo + Orgão
// - Disciplinas (chips)
// - Data de início/fim ou "Sem prazo"
// - Última participação (badge com %) se existir
// - Progresso de tentativas (X de Y)
// - Botões: Participar, Ver Informações, ⋮ (menu)

// Estado vazio: illustração + "Você ainda não tem simulados"
// Botão "Criar meu primeiro simulado"
```

---

### Task 4.2 — Descoberta Pública

**Arquivo:** `app/(tabs)/simulados/disponiveis.tsx`

```typescript
// GET /api/simulados/?status=published&visibility=public
// Suporta query params: q, nature, discipline, page

// Interface:
// - SearchBar no topo
// - Chips de filtro horizontal: Todos, Por Natureza, Por Disciplina
// - Paginação (load more ao chegar no final)
// - FlashList para performance

// Cada card mostra:
// - Título, natureza, cargo
// - Número de questões, tempo limite
// - Criador
// - Botão "Incorporar" se ainda não incorporado
// - Botão "Participar" se já incorporado
```

---

### Task 4.3 — Componente QuizCard

**Arquivo:** `src/components/quiz/QuizCard.tsx`

```typescript
interface QuizCardProps {
  quiz: MyQuiz;
  compact?: boolean;
  onPress?: () => void;
  onMenuPress?: () => void;
}

// Card completo:
// - Cor de borda esquerda = nature_color
// - Header: título + badge de natureza
// - Meta: cargo, orgão
// - Disciplinas: chips horizontais (overflow: scroll)
// - Datas: início e fim formatados em pt-BR
// - Footer: score da última participação + tentativas
// - Menu ⋮ que abre QuizActionsSheet

// Compact (para dashboard):
// - Apenas título + natureza + data + badge de score
```

---

### Task 4.4 — QuizActionsSheet (Bottom Sheet de Ações)

**Arquivo:** `src/components/quiz/QuizActionsSheet.tsx`

Usar `@gorhom/bottom-sheet`. Ações disponíveis dependendo da role e do origin:

```typescript
// Para simulados próprios (creator/admin):
// - Ver Informações → /simulados/[id]/informacoes
// - Participar → /simulados/[id]/participar
// - Editar → /simulados/[id]/editar
// - Ver Ranking → /simulados/[id]/ranking
// - Convites → /simulados/[id]/convites
// - Compartilhar
// - Excluir (admin)

// Para simulados incorporados:
// - Participar
// - Ver Informações
// - Ver Ranking
// - Remover dos Meus Simulados
// - Compartilhar
```

---

### Task 4.5 — Tela de Informações do Simulado

**Arquivo:** `app/simulados/[id]/informacoes.tsx`

```typescript
// GET /api/simulados/:id/og/ → título, descrição, contagens
// GET /api/simulados/:id/ → dados completos

// Seções:
// 1. Header: título, natureza, cargo, orgão
// 2. KPIs em grid (2x3): questões, tempo, tentativas, vagas, criador, data
// 3. Disciplinas: lista com questões por disciplina
// 4. Localidades: lista de cidades/estados com vagas
// 5. Datas: início, fim, is_indeterminate
// 6. Configurações: scoring_mode, tiebreak
// 7. Ações: Participar, Ver Ranking, Ver Gabarito (se já participou)
```

---

### Task 4.6 — Incorporar/Remover Simulado

**Arquivo:** `src/components/quiz/IncorporateButton.tsx`

```typescript
// Botão que alterna entre "Incorporar" e "Remover dos Meus"
// POST /simulados/{id}/incorporar/
// DELETE /simulados/{id}/remover-incorporado/
// Atualiza a lista localmente (optimistic update via React Query)
// Mostrar toast de confirmação

interface IncorporateButtonProps {
  quizId: string;
  isIncorporated: boolean;
  shortcutId: string | null;
  onToggle?: () => void;
}
```

---

### Testes do Sprint 4

```
1. Meus Simulados carrega a lista com cards corretos
2. Filtros (Todos/Meus/Incorporados) funcionam
3. Busca filtra por título em tempo real
4. Card mostra badge de última participação se existir
5. Menu de ações abre bottom sheet corretamente
6. Tela de Descoberta carrega simulados públicos
7. Load more (paginação) funciona ao chegar no fim
8. Incorporar simulado público → aparece em Meus Simulados
9. Remover simulado incorporado → desaparece de Meus Simulados
10. Tela de informações carrega todos os dados do simulado
```

---

## Sprint 5 — Fluxo de Participação

**Objetivo:** Implementar o fluxo completo de fazer um simulado: confirmação → questões → resultado → gabarito → ranking.

---

### Task 5.1 — Confirmação de Participação

**Arquivo:** `src/components/quiz/ParticipationConfirmSheet.tsx`

```typescript
// Bottom sheet exibido antes de iniciar a prova
// Mostrar:
// - Nome do simulado
// - Número de questões
// - Tempo limite (se houver)
// - Tentativas restantes
// - Aviso: "Após iniciar, o timer começa imediatamente"
// Botões: Cancelar | Iniciar Simulado

// POST /simulados/{id}/participate/
// Retorna: { id: participation_id, start_time, ... }
// Navega para /simulados/{id}/participar com participation_id
```

---

### Task 5.2 — Tela de Participação (Play)

**Arquivo:** `app/simulados/[id]/participar.tsx`

Esta é a tela mais complexa do app. Implementar com cuidado:

```typescript
// Estado local:
interface ParticipationState {
  participationId: string;
  questions: QuestionPlay[];
  currentIndex: number;
  answers: Record<string, string>; // questionId → optionId
  timeRemaining: number | null; // segundos
  isFinishing: boolean;
}

// Layout:
// 1. Header fixo: progresso (X/Y), timer, botão sair (com confirmação)
// 2. ProgressBar animada
// 3. ScrollView com:
//    - Enunciado da questão (rich text se necessário)
//    - Opções (radio buttons customizados)
// 4. Footer fixo: Anterior | Próxima | (na última: Finalizar)

// Timer:
// - Decrementar a cada segundo via setInterval
// - Avisos visuais: amarelo (<25%), vermelho (<10%)
// - Ao chegar em 0: finalizar automaticamente

// Salvar resposta:
// POST /simulados/{id}/participate/{pid}/answer/
// Body: { question_id, option_id }
// Fazer debounce de 500ms para não sobrecarregar a API

// Ao finalizar:
// POST /simulados/{id}/participate/{pid}/finish/
// Retorna: { score, total_points, percentage, ... }
// Navegar para resultado

// Prevenir saída acidental: mostrar dialog de confirmação se tentar voltar
// Manter estado em caso de crash (Zustand persist)
```

**QuestionPlayCard:**

```typescript
// Renderizar questão com:
// - Numeração "Questão X de Y"
// - Texto do enunciado (pode ter fórmulas, listas)
// - Se image: exibir com expo-image
// - Opções com ícone de seleção customizado (círculo vazio → preenchido)
// - Opção selecionada: borda e background da cor primary
```

---

### Task 5.3 — Tela de Resultado

Exibida após `POST /finish/`. Tela de celebração/análise:

```typescript
// Layout:
// - Animação de resultado (Reanimated): score em contagem regressiva
// - Ícone de troféu (ouro >= 75%, prata >= 50%, bronze < 50%)
// - Score grande: "X / Y pontos"
// - Percentual: "X%"
// - Tempo gasto
// - Disciplinas: acertos por disciplina
// - Botões:
//   - Ver Gabarito
//   - Ver Ranking
//   - Tentar Novamente (se allowed_attempts > attempts_used)
//   - Voltar para Simulados

// Calcular cor do score:
// >= 75%: text-success
// >= 50%: text-warning
// < 50%: text-destructive
```

---

### Task 5.4 — Gabarito (Revisão de Respostas)

**Arquivo:** `app/simulados/[id]/gabarito/[participationId].tsx`

```typescript
// GET /simulados/{id}/participate/{pid}/gabarito/
// Retorna: { questions: [...], user_answers: [...], correct_answers: [...], score, ... }

// Lista de questões com:
// - Ícone correto/incorreto ao lado do número
// - Enunciado da questão
// - Opções coloridas:
//   - Verde: resposta correta
//   - Vermelho: resposta do usuário (se incorreta)
//   - Neutra: outras opções
// - Explicação (se disponível via AI: POST /questions/ai/explain/)

// Header: score total + percentual
// Filtros: Todas | Corretas | Incorretas | Não respondidas
```

---

### Task 5.5 — Ranking

**Arquivo:** `app/simulados/[id]/ranking.tsx`

```typescript
// GET /simulados/{id}/ranking/
// Retorna lista de participantes com posição, score, tempo

// Layout:
// - Header: título do simulado + countdown (se não encerrado)
// - Minha posição (banner destacado se o usuário estiver no ranking)
// - FlashList de posições:
//   - #1, #2, #3: cards maiores com medalha
//   - Demais: linhas compactas
// - Filtros: Por localidade, Por status

// Atualizar a cada 60s (polling)
// Mostrar skeleton enquanto carrega
```

---

### Task 5.6 — Feedback IA

**Arquivo:** `app/simulados/[id]/feedback.tsx`

```typescript
// Chat interface com a IA de feedback
// GET /simulados/{id}/meu-desempenho/ → dados de performance
// POST /simulados/{id}/feedback/ → { message } → { reply }

// Layout:
// - Header: "Análise de Desempenho"
// - Área de chat (ScrollView invertido)
// - Input de texto + botão Enviar
// - Typing indicator (3 pontos animados)
// - Mensagem inicial automática com resumo do desempenho
// - Sugestões de perguntas rápidas:
//   "Onde errei mais?", "Como melhorar?", "Análise por disciplina"
```

---

### Testes do Sprint 5

```
1. Confirmar participação → cria participation no backend
2. Questões carregam e renderizam corretamente (texto + opções)
3. Selecionar opção → POST /answer/ é chamado
4. Timer conta regressivamente e avisa ao se aproximar do fim
5. Timer 0 → finaliza automaticamente
6. Botão finalizar → POST /finish/ → tela de resultado
7. Score e percentual corretos na tela de resultado
8. Gabarito mostra corretas/incorretas com cores certas
9. Filtros do gabarito funcionam
10. Ranking carrega e mostra posição do usuário
11. Feedback AI responde à mensagem enviada
12. Sair durante a prova: dialog de confirmação aparece
```

---

## Sprint 6 — Funcionalidades do Criador

**Objetivo:** Fluxos de criação, edição e gerenciamento de simulados por usuários com role creator/admin.

---

### Task 6.1 — Criar Simulado Manualmente

**Arquivo:** `app/simulados/criar.tsx`

Formulário multi-step (wizard com 4 etapas):

```typescript
// Etapa 1 — Informações Básicas:
// - Título (obrigatório)
// - Descrição
// - Natureza (Select — GET /catalog/natures/)
// - Banca (Select — GET /catalog/bancas/)
// - Cargo, Orgão, Edital
// - Visibilidade: Pública / Privada

// Etapa 2 — Configurações de Tempo e Tentativas:
// - Data início, Data fim ou "Sem prazo" (switch)
// - Tempo limite em minutos (opcional)
// - Número de tentativas (0 = ilimitado)
// - Modo de pontuação: Padrão / Negativa
// - Tiebreak: checkboxes (mesário, jurado, militar, PCD, titulação)

// Etapa 3 — Disciplinas e Questões:
// - Adicionar disciplinas: Select de disciplina + campo de quantidade
// - Validar disponibilidade: POST /simulados/validate/
//   { nature, banca, disciplines: [{discipline_id, question_count}] }
// - Mostrar disponibilidade de questões por disciplina
// - Lista de disciplinas adicionadas (swipe to remove)

// Etapa 4 — Localidades:
// - Adicionar localidades: Estado (UF) + Cidade + Vagas imediatas + Vagas reserva
// - IBGE API para autocomplete de estados e cidades
// - Lista de localidades adicionadas

// Footer fixo: Anterior | Próxima | (na última: Criar Simulado)
// POST /simulados/ com todos os dados
```

---

### Task 6.2 — Editar Simulado

**Arquivo:** `app/simulados/[id]/editar.tsx`

```typescript
// GET /simulados/{id}/ → carregar dados atuais
// PATCH /simulados/{id}/ → salvar alterações

// Seções editáveis (tabs horizontais):
// - Geral: título, descrição, visibilidade, status
// - Datas: início, fim, indeterminado
// - Configurações: tempo, tentativas, scoring
// - Questões: ver composição atual
// - Localidades: editar vagas

// ATENÇÃO: não permitir edição de natureza/banca/disciplinas
// após publicação (regra de negócio)

// Botão "Publicar" se status === 'draft'
// Botão "Desativar" se status === 'published'
```

---

### Task 6.3 — Gerenciar Convites

**Arquivo:** `app/simulados/[id]/convites.tsx`

```typescript
// GET /simulados/{id}/invites/ → lista de convites enviados
// POST /simulados/{id}/invites/ → enviar novo convite
//   Body: { emails: string[] }
// DELETE /simulados/{id}/invites/{invite_id}/ → revogar

// Layout:
// - Campo de e-mail + botão "Enviar Convite"
// - Lista de convites com status (pendente/aceito/recusado/revogado)
// - Swipe to revoke em convites pendentes
// - Filtro por status

// GET /simulados/users/search/?q=email → autocomplete de usuários
```

---

### Task 6.4 — Tela de Convites Recebidos

**Arquivo:** `app/convites.tsx`

```typescript
// GET /simulados/my-invites/
// Filtros: Pendentes | Aceitos | Recusados

// Cada convite mostra:
// - Nome do simulado
// - Quem convidou
// - Data do convite
// - Botões: Aceitar | Recusar (se pendente)
// POST /simulados/{quiz_id}/invites/{invite_id}/respond/
// Body: { action: 'accept' | 'decline' }
```

---

### Task 6.5 — Compartilhar Simulado

**Arquivo:** `src/components/quiz/ShareSheet.tsx`

```typescript
// Bottom sheet com opções de compartilhamento:
// - Copiar link (share_url do simulado)
// - Compartilhar via Share nativo (expo-sharing)
// - Mostrar código de convite (invite_code)
// - QR Code (react-native-qrcode-svg) gerado a partir do share_url
```

---

### Testes do Sprint 6

```
1. Criar simulado — wizard navega pelas 4 etapas
2. Validação de questões disponíveis funciona antes de criar
3. Criar simulado → POST /simulados/ → aparece em Meus Simulados
4. Editar título e salvar → dados atualizados
5. Publicar simulado draft → status muda para published
6. Enviar convite por e-mail → aparece na lista com status pendente
7. Revogar convite → status muda para revogado
8. Aceitar convite recebido → simulado aparece em Meus Simulados
9. Compartilhar → abre share nativo do dispositivo
10. QR Code gerado corretamente
```

---

## Sprint 7 — Funcionalidades de IA

**Objetivo:** Implementar criação de simulado com IA (upload de edital PDF) e importação de questões com IA.

---

### Task 7.1 — Criar Simulado com IA (Dialog/Sheet)

**Arquivo:** `app/criar-ia.tsx` (tela cheia; substituiu o antigo `CreateQuizWithAiSheet`, removido em 11/2026)

```typescript
// Fluxo completo (idêntico ao web):

// Etapa 1 — Upload do Edital:
// - Botão "Selecionar PDF" via expo-document-picker
// - Validar: apenas PDF, máximo 20MB
// - POST /simulados/ai/simulado/cargos/ (multipart/form-data)
//   → retorna lista de cargos extraídos do edital

// Etapa 2 — Selecionar Cargo:
// - Lista de cargos extraídos com Select
// - POST /simulados/ai/simulado/cotas/ (com cargo selecionado)
//   → retorna modalidades/cotas

// Etapa 3 — Selecionar Cota e Localidade:
// - Select de cota
// - POST /simulados/ai/simulado/localidades/ (com cargo+cota)
//   → retorna localidades com vagas
// - Select de localidade

// Etapa 4 — Configurações:
// - Visibilidade: Pública/Privada
// - Início/Fim, Tentativas, Tempo, Scoring

// Etapa 5 — Geração (Progress):
// - POST /simulados/ai/simulado/gerar/ (multipart com todos os dados)
//   → retorna { job_id }
// - Conectar ao SSE: GET /simulados/ai/simulado/{job_id}/stream/
//   → eventos com { status, progress, message, phase }
// - ProgressBar animada
// - Mensagem de fase atual
// - Ao receber status: 'done' → navegar para o simulado criado
// - Ao receber status: 'error' → mostrar erro

// SSE em React Native — não há EventSource nativo. Usar fetch com stream:
async function connectSSE(jobId: string, onEvent: (data: any) => void) {
  const response = await fetch(`${API_BASE}/simulados/ai/simulado/${jobId}/stream/`, {
    credentials: 'include',
    headers: { Accept: 'text/event-stream', 'Cache-Control': 'no-cache' },
  });
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          onEvent(data);
          if (data.status === 'done' || data.status === 'error') {
            reader.cancel();
            return;
          }
        } catch {}
      }
    }
  }
}
```

---

### Task 7.2 — Upload Multipart para IA

```typescript
// Para enviar PDF via React Native:
async function uploadEditalWithData(
  uri: string,
  filename: string,
  fields: Record<string, string>,
): Promise<Response> {
  const formData = new FormData();
  formData.append('edital', {
    uri,
    name: filename,
    type: 'application/pdf',
  } as any);
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }
  const cookies = await CookieManager.get(BASE_URL);
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v.value}`)
    .join('; ');
  return fetch(`${BASE_URL}/simulados/ai/simulado/gerar/`, {
    method: 'POST',
    headers: {
      Cookie: cookieHeader,
      'X-Requested-With': 'XMLHttpRequest',
      // NÃO definir Content-Type — o fetch define automaticamente com boundary
    },
    body: formData,
  });
}
```

---

### Task 7.3 — Progresso de Geração em Tempo Real

**Arquivo:** `src/components/quiz/AiGenerationProgress.tsx`

```typescript
// Tela/modal de progresso enquanto a IA gera o simulado:
// - ProgressBar animada (0-100)
// - Fase atual com ícone (starting → reading → searching → generating → assembling → done)
// - Mensagem de status
// - Animação de loading (Lottie ou Reanimated)
// - Cancelar (fecha o SSE, mas o job continua no servidor)

const phaseIcons = {
  starting: { icon: Zap, label: 'Iniciando análise' },
  reading: { icon: FileText, label: 'Lendo edital' },
  searching: { icon: Search, label: 'Buscando questões' },
  generating: { icon: Brain, label: 'Gerando questões' },
  assembling: { icon: Package, label: 'Montando simulado' },
  done: { icon: Check, label: 'Concluído!' },
};
```

---

### Task 7.4 — Importar Questões com IA (Admin)

**Arquivo:** `src/components/admin/CreateQuestionWithAiSheet.tsx`

```typescript
// Apenas visível para admins
// Etapa 1: Upload de arquivo (PDF, DOCX, XLSX) via expo-document-picker
// POST /simulados/questions/ai/import/ (multipart: { exam: file })
// Retorna: { job_id }

// Etapa 2: Polling de status
// GET /simulados/questions/ai/import/{job_id}/status/
// Retorna: { status, progress, message, result: { questions: [] } }
// Fazer polling a cada 3s até status === 'done' ou 'error'

// Etapa 3: Revisar questões geradas
// Lista de questões com opções
// Toggle de seleção (selecionar quais importar)
// POST /simulados/questions/ai/confirm/
// Body: { questions: QuestionCreate[] }
```

---

### Task 7.5 — Feedback de Questão Gerada

```typescript
// Botão de thumbs_up/thumbs_down em cada questão gerada
// POST /simulados/ai/simulado/feedback/
// Body: { question_id, kind: 'thumbs_up' | 'thumbs_down' | 'reported', job_id, comment? }
// Exibir campo de comentário se thumbs_down ou reported
```

---

### Testes do Sprint 7

```
1. Selecionar PDF via picker → tamanho validado (rejeitar >20MB)
2. POST /cargos/ com PDF → lista de cargos extraídos aparece
3. Selecionar cargo → POST /cotas/ retorna modalidades
4. Selecionar cota → POST /localidades/ retorna cidades
5. POST /gerar/ → retorna job_id
6. SSE stream recebe eventos de progresso
7. ProgressBar atualiza suavemente com cada evento
8. Status 'done' → navegar para simulado criado
9. Status 'error' → mostrar mensagem de erro
10. Upload de DOCX para questões AI → job criado
11. Polling retorna questões geradas
12. Selecionar e confirmar questões → importadas no banco
```

---

## Sprint 8 — Admin

**Objetivo:** Implementar todas as telas de administração (somente acessíveis para role admin).

---

### Task 8.1 — Dashboard Admin

**Arquivo:** `app/admin/index.tsx`

```typescript
// Guard: if (!isAdmin) return <AdminGuard />
// AdminGuard: Card com ícone de escudo + "Acesso restrito a administradores"

// Links para sub-páginas em grid 2x4:
// Usuários | Disciplinas | Tipos | Perguntas
// Tags | Bancas | Avisos | Permissões

// KPIs: total_questions, total_users, total_quizzes (do stats)
```

---

### Task 8.2 — Gestão de Disciplinas

**Arquivo:** `app/admin/disciplinas.tsx`

```typescript
// GET /simulados/catalog/disciplines/?all=1
// Lista com FlashList + busca
// Cada item: nome, is_active (switch inline), questões associadas
// Ações: editar (bottom sheet), deletar (confirm dialog)
// FAB (+) para adicionar nova

// CatalogSheet (bottom sheet) — campos:
// - Nome (obrigatório)
// - Ativo (switch)

// POST /catalog/disciplines/ → criar
// PATCH /catalog/disciplines/{id}/ → editar
// DELETE /catalog/disciplines/{id}/ → soft delete
```

---

### Task 8.3 — Gestão de Tipos (Naturezas)

**Arquivo:** `app/admin/tipos.tsx`

```typescript
// GET /simulados/catalog/natures/?all=1
// Mesma estrutura que Disciplinas + campo de cor

// CatalogSheet campos:
// - Nome (obrigatório)
// - Cor: ColorPicker (10 cores predefinidas + cor personalizada via input hex)
// - Ativo (switch)

// Exibir badge colorido com a cor escolhida em cada item da lista
```

---

### Task 8.4 — Gestão de Perguntas

**Arquivo:** `app/admin/perguntas.tsx`

```typescript
// GET /simulados/questions/
// Lista extensa — usar paginação ou infinite scroll
// Filtros: natureza, disciplina, banca, tipo, is_active

// Cada item: texto (truncado), tipo, disciplina, natureza, is_active

// Ações:
// - Editar (bottom sheet)
// - Ativar/Desativar
// - Excluir

// QuestionSheet (bottom sheet) — campos:
// - Texto da questão (TextArea)
// - Tipo: multiple_choice | true_false
// - Natureza, Disciplina, Banca (selects)
// - Tags (multiselect)
// - Ativo (switch)
// - Opções de resposta (lista editável):
//   - Texto de cada opção
//   - Radio para marcar qual é a correta
//   - Mínimo 2 opções

// Botão "Importar com IA" (abre CreateQuestionWithAiSheet)
```

---

### Task 8.5 — Gestão de Usuários

**Arquivo:** `app/admin/usuarios.tsx`

```typescript
// GET /accounts/users/
// Lista de usuários com busca

// Cada item: nome, e-mail, roles (badges), is_active, data de cadastro

// Ações:
// - Editar roles (bottom sheet com multiselect de roles)
// - Ativar/Desativar conta

// PATCH /accounts/users/{id}/
// Body: { roles: string[] }
```

---

### Task 8.6 — Avisos Globais (Broadcast)

**Arquivo:** `app/admin/avisos.tsx`

```typescript
// GET /simulados/notices/admin/
// Criar/editar/deletar avisos globais

// NoticeSheet campos:
// - Título
// - Mensagem (TextArea)
// - Tipo: Único (dismissível por usuário) | Período (aparece sempre no intervalo)
// - Prioridade: Baixa | Média | Alta
// - Ativo (switch)
// - Data início / Data fim (para tipo período)

// POST /simulados/notices/ → criar
// PATCH /simulados/notices/{id}/ → editar
// DELETE /simulados/notices/{id}/ → excluir

// Exibir GlobalNoticeModal na tela principal (tabs) quando existirem avisos ativos
```

---

### Testes do Sprint 8

```
1. Acessar /admin sem role admin → tela de bloqueio
2. Criar disciplina → aparece na lista
3. Editar disciplina → dados atualizados
4. Toggle is_active → desativa/reativa disciplina
5. Deletar disciplina → confirmação + soft delete
6. Criar tipo com cor personalizada → badge colorido correto
7. Criar questão multiple_choice com 4 opções → persistido
8. Criar questão true_false com 2 opções → persistido
9. Importar questão com IA funciona
10. Editar role de usuário → roles atualizadas
11. Criar aviso global → modal aparece para usuários
12. Dismiss de aviso único funciona (não aparece mais)
```

---

## Sprint 9 — Perfil Completo

**Objetivo:** Implementar a edição completa do perfil do usuário.

---

### Task 9.1 — Edição de Perfil Básico

**Arquivo:** `app/(tabs)/perfil/editar.tsx`

```typescript
// PATCH /accounts/profile/
// Campos:
// - Avatar (expo-image-picker → upload)
// - Nome, Sobrenome
// - CPF (máscara: 000.000.000-00)
// - Telefone (máscara: (00) 00000-0000)
// - Data de nascimento (DatePicker)
// - Estado (Select — IBGE API)
// - Cidade (Select — IBGE API, dependente do estado)
// - Nível de escolaridade (Select)
// - Raça/Cor (Select — autodeclaração IBGE)
// - É Mesário (Switch)
// - É Jurado (Switch)
// - É Militar (Switch)
// - PCD (Switch)
```

---

### Task 9.2 — Formações Acadêmicas

```typescript
// GET /accounts/me/academic/
// POST /accounts/me/academic/
// PATCH /accounts/me/academic/{id}/
// DELETE /accounts/me/academic/{id}/

// Campos:
// - Nível (Select: ensino_médio, graduação, pós-graduação, mestrado, doutorado)
// - Curso
// - Área do conhecimento
// - Instituição
// - Cidade, País
// - Data início / Data fim
// - Status (em andamento, concluído, trancado)
// - Modalidade (presencial, EAD, semipresencial)
// - Carga horária
```

---

### Task 9.3 — Certificações

```typescript
// GET/POST/PATCH/DELETE /accounts/me/certifications/
// Campos: nome, instituição emissora, data de obtenção,
//         data de validade (opcional), URL de validação, código
```

---

### Task 9.4 — Idiomas

```typescript
// GET/POST/PATCH/DELETE /accounts/me/languages/
// Campos: idioma (Select), leitura, escrita, fala (Select: básico/intermediário/avançado/fluente)
```

---

### Task 9.5 — Perfil Profissional + Alterar Senha

```typescript
// GET/PATCH /accounts/me/professional-profile/
// Campos: área principal, cargo atual, anos de experiência, área de especialização

// Alterar senha:
// POST /accounts/change-password/ (se existir) ou
// fluxo: logout → forgot-password → reset via e-mail
```

---

### Testes do Sprint 9

```
1. Upload de avatar funciona (câmera + galeria)
2. Máscara de CPF formata corretamente
3. Seleção de estado carrega cidades via IBGE API
4. Adicionar formação → aparece na lista
5. Editar formação → dados salvos
6. Deletar formação → confirmação + removida
7. Mesmas operações para certificações e idiomas
8. Perfil profissional salvo corretamente
9. Todas as validações (campos obrigatórios) funcionam
10. Dados exibidos corretamente na tela de perfil após edição
```

---

## Sprint 10 — Polimento e Produção

**Objetivo:** Push notifications, deep links, performance, acessibilidade e preparação para publicação nas stores.

---

### Task 10.1 — Push Notifications

```typescript
// expo-notifications
// 1. Solicitar permissão ao usuário no primeiro login
// 2. Registrar token de push no backend (endpoint a criar ou via /accounts/profile/ PATCH)
// 3. Configurar handlers de notificação:
//    - App em foreground: mostrar banner nativo
//    - App em background: notificação no sistema
//    - App fechado: abrir na tela correta via link

// Mapear tipos de notificação para rotas:
const notificationRoutes = {
  quiz_invite: (data) => `/simulados/${data.quiz_id}/informacoes`,
  quiz_finished: (data) => `/simulados/${data.quiz_id}/ranking`,
  quiz_ending_72h: (data) => `/simulados/${data.quiz_id}/informacoes`,
  quiz_ending_24h: (data) => `/simulados/${data.quiz_id}/participar`,
};
```

---

### Task 10.2 — Deep Links

```typescript
// Configurar scheme: quizzical://
// app.json já tem: "scheme": "quizzical"

// Links suportados:
// quizzical://simulados/{id}       → /simulados/{id}/informacoes
// quizzical://reset-password?token → /(auth)/reset-password
// quizzical://convites?code={code} → aceitar convite
// https://SEU_DOMINIO/simulados/{id} → universal links (iOS) / app links (Android)

// expo-linking para capturar e redirecionar
```

---

### Task 10.3 — Performance e Cache

```typescript
// 1. React Query cache configuration:
// - staleTime: 30s para listas, 5min para dados estáticos (catalog)
// - gcTime: 10min

// 2. FlashList para todas as listas longas (ranking, questões, histórico)

// 3. expo-image para carregamento de imagens:
// - Placeholder blur hash
// - Cache automático

// 4. Memoização:
// - useCallback para handlers em FlashList
// - memo() para QuizCard, QuestionCard

// 5. Lazy loading de telas admin:
// import { lazy } from 'react'; // para telas pesadas

// 6. Skeleton loading em todas as telas (não mostrar conteúdo vazio)
```

---

### Task 10.4 — Acessibilidade

```typescript
// 1. Todos os Pressable/Button com accessibilityLabel
// 2. Imagens com accessibilityLabel
// 3. Inputs com accessibilityHint
// 4. Cores: verificar contraste mínimo 4.5:1
// 5. Tamanho mínimo de toque: 44x44px
// 6. Suporte a Dynamic Type (iOS) — usar sp para fontes
// 7. VoiceOver (iOS) e TalkBack (Android) — testar principais fluxos
```

---

### Task 10.5 — Tratamento de Erros e Estado Offline

```typescript
// 1. ErrorBoundary global em _layout.tsx
// 2. Tela de erro genérica com botão "Tentar novamente"
// 3. NetInfo para detectar conexão:
//    - Banner "Sem conexão" quando offline
//    - Revalidar queries ao reconectar
// 4. Timeout nas requests: AbortController com 30s timeout
// 5. Retry automático com backoff exponencial (já no React Query)
// 6. Mensagens de erro user-friendly (não expor erros técnicos)
```

---

### Task 10.6 — Preparação para Stores

```bash
# iOS
npx expo build:ios  # ou EAS Build
# Android
npx expo build:android

# Checklist antes de publicar:
# [ ] Ícone 1024x1024 (iOS) e adaptive icon (Android)
# [ ] Splash screen configurado
# [ ] Permissões declaradas no app.json
# [ ] HTTPS em produção
# [ ] Versão e build number incrementados
# [ ] Privacy policy URL configurada
# [ ] Testar em dispositivo real (não apenas emulador)
# [ ] Testar fluxo completo offline/online
# [ ] Verificar performance (React Native Profiler)
# [ ] ProGuard rules para Android (se necessário)
```

---

### Testes do Sprint 10

```
1. Push notification recebida enquanto app está fechado → abre na tela correta
2. Deep link quizzical://simulados/{id} → abre tela de informações
3. Deep link de reset-password → tela de reset com token
4. Sem internet: banner aparece e dados em cache exibidos
5. Reconectar internet: dados revalidados automaticamente
6. FlashList não trava com 1000+ itens
7. Imagens carregam com placeholder blur
8. Testar VoiceOver nos fluxos de login e participação
9. Build iOS sem erros
10. Build Android sem erros
11. APK instalado em dispositivo físico funciona corretamente
12. App Store screenshots e metadados preparados
```

---

## 17. Referência de Endpoints

### Accounts

| Método       | Endpoint                             | Auth  | Descrição                 |
| ------------ | ------------------------------------ | ----- | ------------------------- |
| POST         | `/accounts/login/`                   | Não   | Login com email/senha     |
| POST         | `/accounts/register/`                | Não   | Registro                  |
| POST         | `/accounts/logout/`                  | Sim   | Logout (limpa cookies)    |
| GET          | `/accounts/me/`                      | Sim   | Usuário + perfil + roles  |
| PATCH        | `/accounts/profile/`                 | Sim   | Atualizar perfil          |
| POST         | `/accounts/forgot-password/`         | Não   | Solicitar reset           |
| POST         | `/accounts/reset-password/`          | Não   | Confirmar reset com token |
| GET/POST     | `/accounts/me/academic/`             | Sim   | Formações                 |
| PATCH/DELETE | `/accounts/me/academic/{id}/`        | Sim   | Editar/Excluir formação   |
| GET/POST     | `/accounts/me/certifications/`       | Sim   | Certificações             |
| PATCH/DELETE | `/accounts/me/certifications/{id}/`  | Sim   | Editar/Excluir cert.      |
| GET/POST     | `/accounts/me/languages/`            | Sim   | Idiomas                   |
| PATCH/DELETE | `/accounts/me/languages/{id}/`       | Sim   | Editar/Excluir idioma     |
| GET/PATCH    | `/accounts/me/professional-profile/` | Sim   | Perfil profissional       |
| GET          | `/accounts/users/`                   | Admin | Lista usuários            |
| PATCH        | `/accounts/users/{id}/`              | Admin | Editar usuário            |

### Simulados

| Método | Endpoint                               | Auth    | Descrição                           |
| ------ | -------------------------------------- | ------- | ----------------------------------- |
| GET    | `/simulados/`                          | Sim     | Listar simulados                    |
| POST   | `/simulados/`                          | Creator | Criar simulado                      |
| GET    | `/simulados/stats/`                    | Sim     | Estatísticas globais                |
| POST   | `/simulados/validate/`                 | Creator | Validar disponibilidade de questões |
| GET    | `/simulados/meus/`                     | Sim     | Meus simulados (own + incorporated) |
| GET    | `/simulados/{id}/`                     | Sim     | Detalhe do simulado                 |
| PATCH  | `/simulados/{id}/`                     | Creator | Editar simulado                     |
| DELETE | `/simulados/{id}/`                     | Admin   | Excluir simulado                    |
| GET    | `/simulados/{id}/og/`                  | Não     | Open Graph metadata                 |
| POST   | `/simulados/{id}/incorporar/`          | Sim     | Incorporar simulado                 |
| DELETE | `/simulados/{id}/remover-incorporado/` | Sim     | Remover atalho                      |

### Participação

| Método | Endpoint                                      | Auth | Descrição              |
| ------ | --------------------------------------------- | ---- | ---------------------- |
| POST   | `/simulados/{id}/participate/`                | Sim  | Iniciar participação   |
| POST   | `/simulados/{id}/participate/{pid}/answer/`   | Sim  | Responder questão      |
| POST   | `/simulados/{id}/participate/{pid}/finish/`   | Sim  | Finalizar              |
| GET    | `/simulados/{id}/participate/{pid}/gabarito/` | Sim  | Ver gabarito           |
| GET    | `/simulados/{id}/ranking/`                    | Sim  | Ranking                |
| GET    | `/simulados/{id}/meu-desempenho/`             | Sim  | Performance do usuário |
| POST   | `/simulados/{id}/feedback/`                   | Sim  | Chat feedback AI       |

### Convites e Notificações

| Método   | Endpoint                                 | Auth    | Descrição             |
| -------- | ---------------------------------------- | ------- | --------------------- |
| GET      | `/simulados/my-invites/`                 | Sim     | Convites recebidos    |
| GET      | `/simulados/my-sent-invites/`            | Sim     | Convites enviados     |
| GET/POST | `/simulados/{id}/invites/`               | Creator | Lista/Enviar convites |
| DELETE   | `/simulados/{id}/invites/{iid}/`         | Creator | Revogar convite       |
| POST     | `/simulados/{id}/invites/{iid}/respond/` | Sim     | Aceitar/Recusar       |
| GET      | `/simulados/notifications/`              | Sim     | Notificações          |
| POST     | `/simulados/notifications/read-all/`     | Sim     | Marcar todas lidas    |
| POST     | `/simulados/notifications/{id}/read/`    | Sim     | Marcar uma lida       |
| DELETE   | `/simulados/notifications/{id}/`         | Sim     | Excluir               |

### Questões

| Método | Endpoint                                          | Auth    | Descrição            |
| ------ | ------------------------------------------------- | ------- | -------------------- |
| GET    | `/simulados/questions/`                           | Sim     | Listar questões      |
| POST   | `/simulados/questions/`                           | Creator | Criar questão        |
| PATCH  | `/simulados/questions/{id}/`                      | Creator | Editar questão       |
| DELETE | `/simulados/questions/{id}/`                      | Admin   | Excluir questão      |
| POST   | `/simulados/questions/ai/import/`                 | Admin   | Importar via IA      |
| GET    | `/simulados/questions/ai/import/{job_id}/status/` | Admin   | Status do job        |
| POST   | `/simulados/questions/ai/confirm/`                | Admin   | Confirmar importação |
| POST   | `/simulados/questions/ai/explain/`                | Sim     | Explicar resposta    |

### Catálogo

| Método       | Endpoint                               | Auth  | Descrição                     |
| ------------ | -------------------------------------- | ----- | ----------------------------- |
| GET          | `/simulados/catalog/natures/`          | Sim   | Naturezas (?all=1 para admin) |
| POST         | `/simulados/catalog/natures/`          | Admin | Criar natureza                |
| PATCH/DELETE | `/simulados/catalog/natures/{id}/`     | Admin | Editar/Excluir                |
| GET          | `/simulados/catalog/disciplines/`      | Sim   | Disciplinas                   |
| POST         | `/simulados/catalog/disciplines/`      | Admin | Criar                         |
| PATCH/DELETE | `/simulados/catalog/disciplines/{id}/` | Admin | Editar/Excluir                |
| GET          | `/simulados/catalog/tags/`             | Sim   | Tags                          |
| GET          | `/simulados/catalog/bancas/`           | Sim   | Bancas                        |
| GET          | `/simulados/catalog/scoring-rules/`    | Sim   | Regras de pontuação           |

### AI Simulado

| Método | Endpoint                                  | Auth | Descrição                  |
| ------ | ----------------------------------------- | ---- | -------------------------- |
| POST   | `/simulados/ai/simulado/cargos/`          | Sim  | Extrair cargos do edital   |
| POST   | `/simulados/ai/simulado/cotas/`           | Sim  | Extrair cotas              |
| POST   | `/simulados/ai/simulado/localidades/`     | Sim  | Extrair localidades        |
| POST   | `/simulados/ai/simulado/gerar/`           | Sim  | Gerar simulado             |
| GET    | `/simulados/ai/simulado/{job_id}/stream/` | Sim  | SSE de progresso           |
| GET    | `/simulados/ai/simulado/{job_id}/status/` | Sim  | Status polling             |
| POST   | `/simulados/ai/simulado/feedback/`        | Sim  | Feedback de questão gerada |

### Avisos Globais

| Método       | Endpoint                           | Auth  | Descrição              |
| ------------ | ---------------------------------- | ----- | ---------------------- |
| GET          | `/simulados/notices/`              | Sim   | Avisos ativos públicos |
| GET          | `/simulados/notices/admin/`        | Admin | Lista admin            |
| POST         | `/simulados/notices/`              | Admin | Criar aviso            |
| PATCH/DELETE | `/simulados/notices/{id}/`         | Admin | Editar/Excluir         |
| POST         | `/simulados/notices/{id}/dismiss/` | Sim   | Dispensar aviso        |

---

## 18. Modelos de Dados

### TypeScript Completo

```typescript
// src/types/quiz.ts (já descrito na Task 1.4 — expandir com todos os campos)

// src/types/question.ts
export interface Question {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  is_active: boolean;
  points: 1;
  nature: string | null;
  nature_name: string | null;
  discipline: string | null;
  discipline_name: string | null;
  banca: string | null;
  banca_name: string | null;
  tags: string[];
  options: Option[];
  created_at: string;
}

export interface Option {
  id: string;
  text: string;
  is_correct: boolean;
  order_index: number;
}

export interface QuestionPlay {
  id: string;
  text: string;
  image: string | null;
  type: 'multiple_choice' | 'true_false';
  options: { id: string; text: string; order_index: number }[];
}

// src/types/participation.ts
export interface Participation {
  id: string;
  quiz_id: string;
  user_id: string;
  attempt_number: number;
  start_time: string;
  end_time: string | null;
  score: number;
  total_points: number;
  completed: boolean;
}

export interface UserAnswer {
  participation_id: string;
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean;
}

export interface GabaritoItem {
  question: Question;
  correct_option_id: string;
  user_option_id: string | null;
  is_correct: boolean;
}

// src/types/notification.ts
export type NotificationType =
  | 'quiz_invite'
  | 'invite_accepted'
  | 'invite_declined'
  | 'quiz_finished'
  | 'quiz_status'
  | 'quiz_ending_72h'
  | 'quiz_ending_24h'
  | 'ranking_drop'
  | 'performance_agent';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  link: string | null;
  invite_quiz_id: string | null;
  created_at: string;
}

// src/types/catalog.ts
export interface Discipline {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  question_count: number;
}

export interface QuizNature {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

export interface Banca {
  id: string;
  name: string;
  sigla: string;
  scoring_rule: ScoringRule | null;
  is_active: boolean;
}

export interface ScoringRule {
  id: string;
  name: string;
  correct_points: number;
  wrong_points: number;
  blank_points: number;
}

export interface GlobalNotice {
  id: string;
  title: string;
  message: string;
  notice_type: 'single' | 'period';
  priority: 'low' | 'medium' | 'high';
  starts_at: string | null;
  ends_at: string | null;
}
```

---

## Notas Finais para o Agente

### Regras de Implementação Obrigatórias

1. **Nunca modifique o backend.** Toda adaptação deve estar no app mobile.

2. **Cookies são gerenciados exclusivamente pelo `@react-native-cookies/cookies`.** Nunca armazene tokens JWT manualmente.

3. **`@react-native-cookies/cookies` requer build nativo** (`npx expo run:android` / `npx expo run:ios`). Não funciona no Expo Go padrão. Use o `expo-dev-client` ou builds customizados.

4. **SSE não tem suporte nativo em RN.** Use a solução de `fetch + ReadableStream` descrita na Task 7.1.

5. **Todas as listas longas usam `FlashList`**, não `FlatList` ou `ScrollView` simples.

6. **Bottom Sheets substituem Dialogs/Sheets do shadcn/ui.** Use `@gorhom/bottom-sheet` para qualquer modal/drawer.

7. **Acessibilidade:** Todo `Pressable` deve ter `accessibilityRole` e `accessibilityLabel`.

8. **Formulários:** Usar `react-hook-form` + `zod` em todos os formulários. Nunca `useState` para form state.

9. **Erros de API:** Sempre mostrar `showMessage()` (flash-message) ao usuário, nunca `console.error` silencioso.

10. **Imagens:** Usar `expo-image` (não `Image` do RN). Sempre incluir `contentFit` e `placeholder`.

11. **Datas:** Usar `date-fns` com locale `ptBR` para todas as formatações.

12. **Testar em dispositivo físico** antes de encerrar qualquer sprint.

### IBGE API (para seleção de estado/cidade)

```typescript
// Sem autenticação necessária
const IBGE = 'https://servicodados.ibge.gov.br/api/v1';

// Listar estados
GET ${IBGE}/localidades/estados?orderBy=nome
// Retorna: [{ id, nome, sigla, ... }]

// Listar municípios de um estado
GET ${IBGE}/localidades/estados/{uf}/municipios
// Retorna: [{ id, nome, ... }]
```

### Variáveis de Ambiente

```bash
# .env
EXPO_PUBLIC_API_URL=http://192.168.X.X:8001/api   # IP da máquina na rede local (para testar em dispositivo físico)
EXPO_PUBLIC_APP_ENV=development
```

**IMPORTANTE:** Em dispositivo físico, `localhost` não funciona. Usar o IP da máquina na rede local.

### Sequência de Execução dos Sprints

Execute exatamente nesta ordem, sem pular etapas:

```
Sprint 1 → Testes → Sprint 2 → Testes → Sprint 3 → Testes → ...
```

Só avance para o próximo sprint quando **todos os testes** do sprint atual passarem sem erros.

---

---

## 19. Como Testar o App

### Método Recomendado — EAS Build (nuvem)

Este é o jeito mais profissional e não requer instalar Android Studio ou Xcode na máquina.

```bash
# 1. Instalar EAS CLI globalmente
npm install -g eas-cli

# 2. Criar conta gratuita em expo.dev e fazer login
eas login

# 3. Dentro da pasta do projeto mobile, configurar o EAS
eas build:configure

# 4. Gerar APK de desenvolvimento para Android
eas build --profile development --platform android
```

Após o build (10-15 min na primeira vez):

1. Baixar o APK gerado pelo link que aparece no terminal
2. Instalar o APK no celular físico ou emulador Android
3. Iniciar o servidor de desenvolvimento local:

```bash
npx expo start --dev-client
```

4. Escanear o QR code com o app instalado no celular

A partir daí, qualquer mudança no código aparece instantaneamente via **hot reload** — sem precisar rebuildar.

---

### Comparativo de Opções de Teste

|                                   | Expo Go            | `expo run:android`    | EAS Build (nuvem)              |
| --------------------------------- | ------------------ | --------------------- | ------------------------------ |
| Módulos nativos (cookies de auth) | Não                | Sim                   | Sim                            |
| Precisa instalar Android Studio?  | Não                | Sim                   | Não                            |
| Precisa de internet para buildar? | Não                | Não                   | Sim                            |
| Tempo do primeiro build           | Imediato           | 5-10 min              | 10-15 min                      |
| Hot reload após build             | Sim                | Sim                   | Sim                            |
| Recomendado para                  | Protótipos rápidos | Desenvolvimento local | **Desenvolvimento e produção** |

> **Atenção:** O Expo Go **não funciona** para este projeto porque o módulo `@react-native-cookies/cookies` é nativo e não é suportado pelo Expo Go padrão. Use EAS Build ou `expo run:android`.

---

### Configuração da URL do Backend

O backend precisa estar acessível pelo dispositivo/emulador. Configure o `.env` conforme o ambiente:

```bash
# Emulador Android (Android Studio)
EXPO_PUBLIC_API_URL=http://10.0.2.2:8001/api

# Emulador iOS (Mac)
EXPO_PUBLIC_API_URL=http://localhost:8001/api

# Dispositivo físico na mesma rede Wi-Fi
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:8001/api
# (substituir pelo IP real da sua máquina: ipconfig no Windows / ifconfig no Mac)
```

---

### Build de Produção (para publicar nas stores)

```bash
# Google Play Store (gera AAB)
eas build --profile production --platform android

# Apple App Store (gera IPA — requer conta Apple Developer)
eas build --profile production --platform ios

# Enviar direto para as stores
eas submit --platform android
eas submit --platform ios
```

---

_Documento gerado em 2026-06-18. Versão 1.0_
_Projeto: quizzical-brain-builder | Backend: Django REST Framework | Mobile: Expo React Native_
