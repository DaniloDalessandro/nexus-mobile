---
name: ui-ux
description: Use quando o usuário pedir para criar, modificar ou esboçar componentes UI, telas, layouts, sheets, cards, headers, listas, formulários, fluxos de navegação ou qualquer artefato de interface React Native/Expo no projeto Telmi/Quizzical Brain Builder. Gera ou edita código UI/UX seguindo o design system do MOBILE_SPEC.md (NativeWind v4, shadcn/ui adaptado, dark mode, acessibilidade, safe-area). Use também para dúvidas de design system, paleta, tipografia, espaçamento, ícones e padrões visuais do app.
---

# UI/UX para o Quizzical Brain Builder

Gera e edita componentes e telas React Native (Expo Router) em `src/components/` e
`app/` seguindo o design system e padrões já consolidados. Sempre priorize
reutilizar primitivas existentes em `src/components/ui/` antes de criar do zero.

## Quando acionar

- O usuário pede: "cria um componente", "faz uma tela", "monta o layout de",
  "adiciona um sheet/modal", "um card de X", "um formulário de Y", "um header",
  "uma lista de Z", "refaz a UI de", "melhora a aparência de".
- O usuário menciona design system, paleta, cores, tipografia, ícones, dark
  mode, espaçamento, sombras, raios, animações de UI.
- O usuário pede esboço/wireframe em código de uma tela descrita no spec.
- NÃO use para revisão de conformidade (existe `spec-review`) nem para debug de
  build Expo (skill própria). Foca em PRODUZIR ou EDITAR UI.

## Fontes de verdade (leia antes de gerar)

Sempre consulte estas fontes antes de escrever código UI:

- `MOBILE_SPEC.md` §3 — Identidade Visual (paleta exata, tipografia, raios,
  sombras). A paleta é canônica: use os hexes/tokens de lá, não invente.
- `MOBILE_SPEC.md` §4 — Arquitetura (onde cada componente/tela vive).
- `MOBILE_SPEC.md` Task 1.3 — Componentes UI primitivos (APIs de referência).
- A sprint correspondente à feature (Task 4.1–10.6) para layout/fluxo esperado
  de cada tela.
- `tailwind.config.js` — tokens de cor mapeados (`primary`, `accent`, `border`,
  `input`, `ring`, `card`, `muted`, `destructive`, `success`, `warning`,
  `correct`, `incorrect`).
- `src/constants/{colors,typography,theme}.ts` — tokens estruturados.
- Componentes irmãos em `src/components/ui/` — siga o estilo deles.

## Princípios obrigatórios

### 1. Estilização: NativeWind + `cn()`
- Toda estilização via `className` com tokens do Tailwind. Composição via
  `cn(...)` de `@/utils/cn`. Nunca use `StyleSheet.create` para o que o
  Tailwind já cobre.
- Variantes como mapas `Record<Variant, string>` (ver `Button.tsx`,
  `Badge.tsx`), nunca ternários encadeados.
- `className` sempre aceito como prop no componente novo, mesclado por último
  em `cn(...)` para permitir override pelo caller.

### 2. Tema light/dark
- Cores via `useColorScheme()` de `@/hooks/useColorScheme` → retorna
  `{ scheme, colors, isDark }`. Use `colors.X` quando precisar passar cor
  para props não-className (ex.: `color` de ícone `lucide`, `style` de
  `backgroundComponent` do BottomSheet, `placeholderTextColor`).
- Em `className`, prefira os tokens semânticos (`bg-card`, `text-foreground`,
  `border-border`, `text-muted-foreground`) — eles já trocam com o tema.
- Não hardcode hex. Se precisar de um tom fora dos tokens, adicione em
  `tailwind.config.js` e `src/constants/colors.ts` primeiro.

### 3. Reutilizar primitivas
Antes de criar qualquer elemento novo, confirme se já existe em
`src/components/ui/`: Button, Input, Card, Badge, Avatar, Skeleton,
ProgressBar, Switch, Select, Checkbox, Separator, Toast, BottomSheet,
EmptyState. Componha em cima deles. Se criar uma primitiva nova, coloque-a em
`src/components/ui/` e exporte via `src/components/ui/index.ts`.

### 4. Componentes e telas — estrutura
- **Primitiva/UI reutilizável** → `src/components/ui/<Nome>.tsx`
  - Interface tipada, `className` prop, `forwardRef` quando faz sentido
    (ex.: BottomSheet). `displayName` definido se `forwardRef`.
- **Componente de domínio** → `src/components/<area>/<Nome>.tsx` (ex.:
  `quiz/QuizCard.tsx`, `admin/CatalogSheet.tsx`, `notifications/NotificationItem.tsx`).
- **Tela** → `app/<rota>/<arquivo>.tsx` seguindo o file-based routing do Expo
  Router (ver §4 do spec para árvore completa). Telas só importam de `@/`, nunca
  exportam nada além do default.

### 5. Modais e sheets
- Sempre `BottomSheet` (`@gorhom/bottom-sheet`) via `forwardRef<BottomSheetModal>`.
  Provider `BottomSheetModalProvider` já está no `_layout.tsx` raiz.
- `snapPoints` em array de strings percentuais (`['50%']`, `['40%','80%']`).
- Handle customizado: peg indicate fino `w-10 h-1.5 rounded-full bg-muted-foreground/40`.
- Botão fechar: ícone `X` do `lucide-react-native` com `accessibilityLabel="Fechar"`.
- Nunca use `Modal` do RN para conteúdo navegável — só para casos muito
  específicos (ex.: overlay fullscreen de imagem). Em duvida, BottomSheet.

### 6. Listas
- Listas de dados com `@shopify/flash-list` (`FlashList`), nunca `FlatList`.
  Defina `estimatedItemSize` numérico. `keyExtractor` obrigatório.
- Pull-to-refresh via `onRefresh` + `refreshing` state.
- Lista vazia → componente `EmptyState` com `icon`, `title`, `description`,
  `actionLabel` + `onAction` quando aplicável.
- Loading inicial → `Skeleton` no formato do item real (mesmas dimensões).
- Para listas com swipe-to-delete, use `react-native-gesture-handler`.

### 7. Formulários
- `react-hook-form` + `zod` + `@hookform/resolvers/zod`. Schemas em
  `src/utils/validation.ts` ou co-localizados quando específicos.
- Inputs via `<Input>` de `@/components/ui` com `label` e `error` props.
  Erros conectados: `<Controller control={control} name="x" render={({field:{onChange,value,ref}, fieldState:{error}})=>(<Input ... error={error?.message} .../>)}/>`
- Submit: `<Button loading={isSubmitting}>`. Estado disabled quando inválido
  só se houver feedback visual claro.
- Toasts de sucesso/erro via `react-native-flash-message` (`showMessage`).

### 8. Navegação e Header
- Header customizado via `src/components/layout/Header.tsx` com `title`,
  `showBack`, `rightAction`. Respeita `useSafeAreaInsets().top`.
- Stack screens: `options={{ headerShown: false }}` e renderize `<Header>` no
  topo quando precisar de customização.
- Tab bar: configurada em `app/(tabs)/_layout.tsx`. Ícones `lucide-react-native`.
- Deep links via `expo-linking` (Task 10.2) — prefixo definido em `app.json`.

### 9. Ícones
- Sempre `lucide-react-native`. Import nomeado por ícone: `import { Bell, X } from 'lucide-react-native'`.
- Tamanhos consistentes: 16/20/22/24/28. Cor via prop `color={colors.foreground}`.
- Mapeamento de ícones por tipo de notificação está em Task 3.3 — siga a
  tabela ao criar NotificationItem ou similar.

### 10. Acessibilidade (Task 10.4)
- `Pressable`/`Button` com `accessibilityRole="button"` e
  `accessibilityState={{ disabled: !!isDisabled }}`.
- Inputs com `accessibilityLabel` (ou `label` prop do Input) e
  `accessibilityHint`.
- Imagens com `accessibilityLabel` descritivo.
- Touch target mínimo 44x44px (padding mínimo no `Pressable`).
- Contraste mínimo 4.5:1 — validar com a paleta do §3.
- Não dependa só de cor para transmitir estado (use ícone + cor + texto).

### 11. Safe area e teclado
- Telas com header customizado ou conteúdo sob status bar: envolva em
  `SafeAreaView` de `react-native-safe-area-context` ou use
  `useSafeAreaInsets()` para padding manual.
- Formulários: `KeyboardAvoidingView` com `behavior={Platform.OS === 'ios' ? 'padding' : undefined'}`
  + `ScrollView` (ou `FlashList` com `keyboardShouldPersistTaps="handled"`).
- `KeyboardAvoidingView` deve envolver o conteúdo, não a tela inteira com tab bar.

### 12. Animações
- 60fps via `react-native-reanimated` (worklets no thread nativo). Skeleton já
  usa `Animated.View` + `useSharedValue` + `withRepeat` — siga esse padrão.
- Transições de tela via `react-native-screens` (`transitionEffect`).
- Evite `Animated` API do core RN para animações contínuas.

### 13. Imagens e avatares
- Imagens via `expo-image` com `contentFit="cover"` e `transitionEffect="cross-fade"`.
  Não use `Image` do core.
- Avatares via `<Avatar>` de `@/components/ui` com fallback de iniciais.
- Splash/icon em `assets/images/` (ver Task 10.6).

### 14. Estados de UI
Todo componente/tela que carrega dados precisa tratar explicitamente:
- **Loading**: `Skeleton` ou `ActivityIndicator` (cor `colors.primary`).
- **Empty**: `EmptyState` com ícone contextual + CTA quando fizer sentido.
- **Error**: tela/mensagem com botão "Tentar novamente" (Task 10.5). Não
  exibir `error.details` técnico — só mensagem user-friendly.
- **Offline**: banner "Sem conexão" via NetInfo (Task 10.5).

### 15. Espaçamento e ritmo (convenções observadas)
- Padding de tela: `px-4 py-3` (Header) / `px-4` para conteúdo lateral.
- Gaps entre campos de form: `gap-1.5` (label→input), `gap-4` entre fields.
- Card: `p-4`, `rounded-xl`, `border border-border`, `bg-card`.
- Badges: `rounded-full px-2.5 py-0.5 text-xs font-semibold`.
- Botões: `sm=px-3 py-1.5`, `md=px-4 py-2.5`, `lg=px-6 py-3.5`, `rounded-lg`.

## Fluxo ao gerar algo novo

1. **Localize** a primitiva/componente irmão mais próximo com `glob`/`read`
   (ex.: antes de criar `RadioGroup`, leia `Checkbox.tsx` e `Switch.tsx`).
2. **Confirme** tokens no `tailwind.config.js` e na seção §3 do spec antes de
   usar cores/tamanhos não evidentes.
3. **Escreva** o arquivo no caminho correto (UI em `src/components/ui/`,
   domínio em `src/components/<area>/`, tela em `app/<rota>/`).
4. **Atualize** `src/components/ui/index.ts` se criar nova primitiva lá.
5. **Verifique** com `npm run tsc` (typecheck) e `npm run lint` (eslint).
   Corrija erros antes de entregar.
6. **Descreva** ao usuário onde colocou, quais props expôs, e como reutilizar.

## Exemplo de primitiva nova (padrão a seguir)

```tsx
import { View, Text, Pressable } from 'react-native';
import { cn } from '@/utils/cn';
import React from 'react';

interface TabsProps {
  tabs: string[];
  value: number;
  onChange: (index: number) => void;
  className?: string;
}

export function Tabs({ tabs, value, onChange, className }: TabsProps) {
  return (
    <View className={cn('flex-row bg-muted rounded-lg p-1 gap-1', className)}>
      {tabs.map((label, i) => (
        <Pressable
          key={label}
          onPress={() => onChange(i)}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === value }}
          className={cn(
            'flex-1 py-1.5 rounded-md items-center',
            i === value ? 'bg-card' : 'bg-transparent',
          )}
        >
          <Text
            className={cn(
              'text-sm font-medium',
              i === value ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
```

## Anti-padrões a evitar

- ❌ `StyleSheet.create` para layout/cores cobertas pelo Tailwind.
- ❌ Cores hex hardcoded (`#6366f1`) em className — use `bg-primary`.
- ❌ `Modal` do RN para menus/sheets — use `BottomSheet`.
- ❌ `FlatList` para listas de dados — use `FlashList`.
- ❌ `Image` do core — use `expo-image`.
- ❌ Duplicar lógica de cookie/auth — use `apiRequest` + `useAuth`.
- ❌ Ternários encadeados de className — use `Record<Variant, string>`.
- ❌ `any` em props — tipagem strict, `interface` nomeada.
- ❌ Hardcode de strings de erro técnica na UI — mensagem user-friendly.
- ❌ Touch targets < 44px em elementos tocáveis.
- ❌ Animations JS no thread principal — use Reanimated worklets.

## Entrega

Ao final, liste para o usuário:
- Arquivos criados/editados (caminhos completos).
- Primitivas reutilizadas.
- Props novas expostas.
- Próximos passos sugeridos (ex.: integrar em qual tela, qual query conectar).
