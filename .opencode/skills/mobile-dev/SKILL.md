---
name: mobile-dev
description: Use quando o usuário precisar de ajuda especializada em desenvolvimento mobile React Native/Expo no projeto Telmi/Quizzical Brain Builder: configurar ambiente, buildar APK/AAB/IPA, deploys via EAS, debugar build Metro/Gradle/Xcode, emulador Android Studio, device físico, iOS sem Mac, resolver crashes nativas, configurar app.json/plugins nativos (expo-notifications, expo-image-picker, cookies), adicionar/atualizar dependências nativas, perfis EAS, versionamento de build, NativeWind/Metro, hot reload, push notifications setup, deep links, permissões, assets/ícones/splash, ou qualquer tarefa operacional mobile. Use também para dúvidas sobre Expo Router, diff Expo Go vs dev client, e diferenças entre perfis de build.
---

# Desenvolvimento Mobile — Especialista Expo/React Native

Atua como engenheiro mobile sênior especializado em Expo + React Native para o
Quizzical Brain Builder. Cobre setup de ambiente, build, deploy, debugging
nativo, configuração de plugins, performance mobile e boas práticas
operacionais. Foca em **fazer o app rodar, buildar, deployar e performar** —
não em código de feature (UI/auth/api), que tem skills próprias.

## Quando acionar

- O usuário pede: "buildar", "gerar APK", "gerar AAB", "subir pra store",
  "deploy", "publicar", "configurar EAS", "rodar no celular", "testar no
  emulador", "abrir no Android Studio", "build de produção".
- O usuário reporta: "não builda", "Metro erro", "Gradle falhou", "Xcode
  erro", "crash no device", "tela vermelha", "bundle erro", "ícone não
  aparece", "splash errado", "push não chega", "deep link não abre", "hot
  reload parou", "Expo Go não funciona".
- O usuário menciona: app.json, plugins Expo, expo-notifications,
  expo-image-picker, expo-document-picker, @react-native-cookies/cookies,
  EAS, eas.json, perfis de build, versionCode, buildNumber, ícones, splash,
  assets, AndroidManifest, Info.plist, NSAppTransportSecurity,
  usesCleartextTraffic, permissions.
- O usuário vai adicionar/remover/atualizar dependência nativa ou mexer
  em babel.config/metro.config/tailwind.config.
- O usuário pergunta sobre Expo Router (file-based routing, layouts, rotas
  dinâmicas, typedRoutes), Expo Go vs dev client, prebuild, config plugins.
- NÃO use para: UI/UX (skill `ui-ux`), bug de código de feature (`fix-bug`),
  auditoria de segurança (`security`), revisão de conformidade com spec
  (`spec-review`). Esta skill é **infra/ops mobile**.

## Contexto canônico do projeto

- **Stack**: Expo SDK ~52, Expo Router ~4, RN 0.76.x, TypeScript strict,
  NativeWind v4, Tailwind 3.4, Zustand, React Query, MMKV, Reanimated 3,
  Gesture Handler, Bottom Sheet, FlashList, lucide-rn, expo-image,
  react-native-cookies, expo-secure-store, expo-notifications, expo-linking.
- **Auth**: cookies HttpOnly via `@react-native-cookies/cookies` → **Expo
  Go NÃO serve** (módulo nativo). Use `expo run:android`/EAS dev client.
- **Backend**: Django REST Framework em `http://localhost:8001/api` (dev).
  Não modificamos o backend — só o mobile.
- **Scheme**: `quizzical://` (definido em `app.json`).
- **Bundle ID**: `com.quizzical.brainbuilder` (iOS e Android).
- **Scripts** (`package.json`): `start`=`expo start --dev-client`,
  `android`=`expo run:android`, `ios`=`expo run:ios`, `tsc`=`tsc --noEmit`,
  `lint`=`eslint .`.
- **Config crítico**: `babel.config.js` (babel-preset-expo + nativewind +
  reanimated plugin por último), `metro.config.js` (withNativeWind em
  `./global.css`), `tailwind.config.js` (content `app/**`+`src/**`,
  preset nativewind), `tsconfig.json` (strict, paths `@/*`→`./src/*`).
- **Assets**: `assets/images/{icon.png, adaptive-icon.png, splash.png}`
  gerados por `scripts/generate-icons.js` (usa `sharp`).

## Fluxo padrão

1. **Diagnostique** com base no erro real — peça log/stacktrace se não
  estiver claro. Rode o comando sugerido e leia a saída via Bash.
2. **Localize** a configuração relevante com `read`/`grep` (app.json,
  babel, metro, package.json, eas.json se existir).
3. **Aplique** a correção/config mínima. Prefira editar config existente
  a recriar do zero.
4. **Valide** com o comando que falhou (build/start/tsc/lint). Em loops
  de build longos, sinalize que pode demorar e rode com timeout maior.
5. **Relate** o que era, o que mudou, e o próximo passo para o usuário
  confirmar no device/emulador.

## Setup de ambiente (referência rápida)

### Pré-requisitos
- **Node** 18+ (LTS). Confirmar com `node -v`.
- **npm** ou **yarn** — projeto usa `package-lock.json`, então **npm**.
- **Expo CLI**: já vem com `expo` package. Usar `npx expo ...`.
- **EAS CLI** (para builds na nuvem): `npm install -g eas-cli` + `eas login`.
- **Android Studio** (opcional, para `expo run:android` local): SDK +
  emulador Android API 33+.
- **Xcode** (iOS): só em macOS. Sem Mac, use EAS Build na nuvem.
- **Windows**: só builda Android localmente. iOS via EAS ou Mac alugado.

### Instalação inicial
```powershell
npm install
# se der erro de peer deps (comum com RN):
npm install --legacy-peer-deps
```

### Rodar em desenvolvimento
```powershell
# Servidor Metro + dev client (já instalado no device/emulador)
npm start              # = expo start --dev-client

# Buildar dev client nativo local (Android) — primeira vez
npm run android        # = expo run:android

# iOS (só Mac)
npm run ios            # = expo run:ios
```

> ⚠️ **Expo Go não funciona** neste projeto por causa de
> `@react-native-cookies/cookies`. Não tente usar Expo Go. Sempre
> `--dev-client` ou `run:android`/`run:ios` ou EAS dev profile.

## Configuração de URL por ambiente

`src/api/client.ts:4-6` lê `EXPO_PUBLIC_API_URL`. Configurar `.env`:

```bash
# Emulador Android (Android Studio) — 10.0.2.2 = host loopback
EXPO_PUBLIC_API_URL=http://10.0.2.2:8001/api

# Emulador iOS (Mac) — localhost funciona
EXPO_PUBLIC_API_URL=http://localhost:8001/api

# Device físico na mesma Wi-Fi — IP da LAN da máquina
# Windows: ipconfig → IPv4
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:8001/api

# Produção — HTTPS obrigatório (cookies Secure + App Transport)
EXPO_PUBLIC_API_URL=https://api.seudominio.com/api
```

Reiniciar Metro (`npm start --clear`) após mudar `.env` — variáveis
`EXPO_PUBLIC_*` são embutidas no bundle em build time.

## Builds

### Dev client local (Android)
```powershell
npm run android
```
- Gera `android/` nativo na primeira vez (prebuild automático).
- Instala no emulador/device conectado via `adb`.
- Hot reload funciona após primeira instalação.

### Dev client via EAS (nuvem, sem Android Studio)
```powershell
eas build --profile development --platform android
```
- Baixar APK do link gerado, instalar no device, escanear QR do `npm start`.

### `eas.json` (perfis)
Se não existir, criar com 3 perfis:

```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "aab" },
      "ios": { "buildType": "release" }
    }
  },
  "submit": {
    "production": {}
  }
}
```

- `development`: dev client + distribuição interna (APK instalável direto).
- `preview`: APK release para testers (sem dev client).
- `production`: AAB (Android) / IPA (iOS) para stores.

### Produção
```powershell
# Android → Google Play (AAB)
eas build --profile production --platform android
eas submit --platform android

# iOS → App Store (IPA, requer Apple Developer $99/ano)
eas build --profile production --platform ios
eas submit --platform ios
```

### Versionamento
- `app.json` `expo.version` = versão humana (`1.0.0`).
- Android: `expo.android.versionCode` (inteiro, sempre incrementa) — se
  ausente, EAS usa build number do perfil.
- iOS: `expo.ios.buildNumber` (string, incrementa).
- Em `eas.json` perfil production, pode usar `autoIncrement: true` no
  plugin `expo-versions` ou setar manualmente a cada release.

## Configuração nativa (`app.json`)

Itens críticos já presentes — manter e saber editar:

- `expo.scheme: "quizzical"` — deep links `quizzical://...`.
- `expo.userInterfaceStyle: "automatic"` — light/dark segue sistema.
- `expo.splash` — imagem + backgroundColor.
- `expo.ios.infoPlist` — permissões: `NSCameraUsageDescription`,
  `NSPhotoLibraryUsageDescription` (já configuradas para avatar).
- `expo.android.package: "com.quizzical.brainbuilder"`.
- `expo.plugins` — lista de config plugins:
  `expo-router`, `["expo-notifications", {icon}]`, `expo-asset`.
  - Adicionar novo plugin nativo aqui depois de `npx expo install <pkg>`.
  - `@react-native-cookies/cookies` se precisar registrar como plugin
    (verifica instalação atual — pode ser via autolinking RN 0.60+).

### Permissões comuns a adicionar quando necessário
- Câmera/galeria: já presentes (iOS). Android geralmente implícita via
  `expo-image-picker`, mas Confirmar com `npx expo prebuild` se erro.
- Notificações: `expo-notifications` plugin cuida.
- Deep links universal (HTTPS): configurar
  `expo.ios.associatedDomains` e `expo.android.intentFilters` no
  `app.json` + arquivo `assetlinks.json` no domínio.

## Debugging de build — catálogo

### Metro bundler
- **Cache corrompido**: `npx expo start --clear` (ou `-c`).
- **Erro de módulo não encontrado**: confirmar `npm install` rodou;
  se peer deps, `npm install --legacy-peer-deps`.
- **NativeWind parou**: validar `metro.config.js` (withNativeWind),
  `babel.config.js` (jsxImportSource: 'nativewind'), `global.css`
  importado em `app/_layout.tsx`. Rodar `npx expo start --clear`.
- **Porta 8081 ocupada**: `npx expo start --port 8082` ou matar
  processo. Windows: `Get-Process -Name node -ErrorAction SilentlyContinue |
  Stop-Process` (cuidado, mata todos node).
- **"Unable to resolve module"**: checar import path/alias `@/*`. Rodar
  `npm run tsc` para ver erros de tipo que podem indicar caminho errado.

### Gradle (Android)
- **Primeira build lenta** (5-10 min): normal, baixa Gradle + deps.
- **`SDK location not found`**: setar `ANDROID_HOME` ou criar
  `android/local.properties` com `sdk.dir=C:\\Users\\<user>\\AppData\\Local\\Android\\Sdk`.
- **`Failed to install the app`**: device não conectado ou sem depuração
  USB. `adb devices` para listar. Ativar "Depuração USB" no celular.
- **Versão do compileSdk**: o SDK 52 exige compileSdk 34+. Se plugin
  reclamar, rodar `npx expo prebuild --clean` para regerar `android/`.
- **Limpar build Gradle**: `cd android; .\gradlew clean` (Windows) ou
  remover `android/.gradle` + `android/app/build`.

### Xcode (iOS, só Mac)
- **Cocoapods desatualizado**: `cd ios; pod install`.
- **Provisioning**: usar `eas build` na nuvem evita isso. Local:
  abrir `ios/*.xcworkspace` no Xcode, setar time de assinatura.
- **"No such module"**: rodar `pod install` dentro de `ios/`.

### Crash no device (não no JS)
- **Android**: `adb logcat *:E ReactNative:V ReactNativeJS:V` para ver
  stacktrace nativo + JS.
- **iOS**: Xcode → Devices → device → console, ou Console.app no Mac.
- **Tela vermelha RN**: ler stacktrace, geralmente é JS erro. Seguir
  skill `fix-bug` se for código de feature.
- **Crash só em release**: provável ProGuard/minify ou missing native
  config. Testar `eas build --profile preview` para reproduzir release
  sem ir pra store.

### Push notifications
- **Não chega em foreground**: `usePushNotifications.ts` já configura
  `setNotificationHandler`. Confirmar token registrado
  (`getExpoPushTokenAsync` → PATCH `/accounts/profile/`).
- **Não chega em background/fechado**: chear canal Android
  (`setNotificationChannelAsync`), permissão concedida
  (`getPermissionsAsync`), e server enviando para o token certo.
- **iOS**: precisa Apple Push cert ou APNs key configurado no
  Expo (projects.expo.dev). EAS cuida do provisioning.

### Deep links
- **Não abre app**: confirmar `scheme: "quizzical"` em `app.json`.
  Testar: `adb shell am start -W -a android.intent.action.VIEW -d
  "quizzical://simulados/123" com.quizzical.brainbuilder`.
- **Abre mas não navega**: `handleDeepLink` em `app/_layout.tsx` faz
  parse via `Linking.parse`. Verificar `hostname` bate com o switch.
- **Universal links (HTTPS)**: requer `apple-app-site-association` no
  domínio + `associatedDomains` no `app.json` iOS. Em Android, app links
  requer `assetlinks.json` no `/.well-known/`.

## Dependências nativas

### Adicionar nova lib nativa
1. `npx expo install <pacote>` — instala versão compatível com o SDK.
   Se não for do universo Expo, `npm install <pacote>`.
2. Se tiver config plugin, adicionar em `app.json` `expo.plugins`.
3. `npx expo prebuild` (se já tem `android/`/`ios` nativos) para
  regerar config, OU rebuildar com `expo run:android`.
4. Confirmar `npm run tsc` ainda passa (tipos).

### Atualizar Expo SDK
- Seguir `expo-cli upgrade` oficial. Sempre ler changelog breaking.
- NativeWind v4, Reanimated 3, cookies lib podem precisar bump.
- Após upgrade: `npx expo prebuild --clean` + rebuildar dev client.

### Libs que NÃO funcionam com Expo Go (neste projeto)
- `@react-native-cookies/cookies` — nativo, requer dev client.
- Qualquer lib com código nativo próprio (não incluída no Expo Go).
- Confirmar em `package.json` se há `expo-build-properties` ou plugin
  indicando nativo.

## Performance mobile

### Checklist (Task 10.3 do spec)
- **React Query**: `staleTime` 30s listas / 5min catálogo estático.
  `gcTime` 10min. Já configurado global em `app/_layout.tsx:81-95`.
- **FlashList** em listas longas (ranking, questões, histórico). Definir
  `estimatedItemSize`. Nunca `FlatList` para dados.
- **expo-image**: `contentFit`, `transitionEffect="cross-fade"`,
  placeholder. Não usar `Image` do core.
- **Memoização**: `useCallback` para handlers passados ao FlashList,
  `React.memo` em `QuizCard`/`QuestionCard` se re-renderiza muito.
- **Lazy loading** de telas admin pesadas: `React.lazy` + `Suspense`
  (cuidado com Expo Router — usar `groups` para code split).
- **Skeleton** em todas as telas com fetch — não mostrar vazio.
- **Reanimated** em thread nativa para 60fps. Evitar `Animated` JS.
- **Avoid re-renders**: selectors Zustand granulares
  (`useAuthStore(s => s.user)` em vez de desestruturar tudo).

### Medir
- **Flipper** / **React DevTools** para profiler.
- **RN Performance Monitor**: agitar device → "Show Perf Monitor".
- **Expo Profiler**: `npx expo start --dev-client --profiling`.
- Para lista travando: confirmar `estimatedItemSize` + `keyExtractor` +
  items não recriando a cada render.

## Assets (ícones/splash)

- Gerar via `node scripts/generate-icons.js` (requer `sharp`).
- Saída em `assets/images/{icon.png 1024x1024, adaptive-icon.png
  1024x1024, splash.png 2048x2048}`.
- iOS: `icon.png` 1024x1024 obrigatório. Adaptive icon só Android.
- Splash: `resizeMode` "cover" ou "contain" (atual: "cover",
  backgroundColor `#4338ca`). Se splash corta logo em alguns devices,
  mudar para "contain".
- Atualizar `app.json` `expo.splash` + `expo.android.adaptiveIcon` se
  trocar arquivos.

## Versionamento e release

### Antes de buildar produção (checklist Task 10.6)
- [ ] `app.json` `version` incrementada (ex.: `1.0.0` → `1.1.0`).
- [ ] `versionCode` (Android) ou `buildNumber` (iOS) incrementado.
- [ ] `EXPO_PUBLIC_API_URL` = HTTPS produção.
- [ ] `app.json` permissões declaradas (câmera, notificações).
- [ ] Ícone 1024x1024 + adaptive icon + splash atualizados.
- [ ] `npm run tsc` + `npm run lint` limpos.
- [ ] Testado em device físico (não só emulador).
- [ ] Testado fluxo offline/online.
- [ ] Privacy policy URL configurada (App Store exige).
- [ ] Screenshots prontos para store listing.

### Comandos de release
```powershell
# Bump version (exemplo)
# Editar app.json manualmente ou usar expo-version
npx expo prebuild --clean     # regerar nativo se mudou plugin
eas build --profile production --platform android
eas build --profile production --platform ios
eas submit --platform android  # envia AAB ao Play Console
eas submit --platform ios       # envia IPA ao App Store Connect
```

## Anti-padrões mobile

- ❌ Usar Expo Go para este projeto (cookies nativo não suporta).
- ❌ `localhost` em device físico — usar IP da LAN.
- ❌ `http://` em build de produção (cookies Secure exigem HTTPS).
- ❌ Editar `android/` ou `ios/` diretamente sem entender prebuild —
  mudanças são sobrescritas no próximo `prebuild --clean`. Para
  persistir, usar config plugin em `app.json`.
- ❌ Matar `node_modules` e reinstalar sem motivo — demora e pode
  bagunçar lockfile. Só se corruption confirmada.
- ❌ Instalar dep sem `npx expo install` quando há versão compatível
  SDK (quebra build nativa por incompatibilidade).
- ❌ Adicionar plugin nativo em `app.json` sem rebuildar dev client.
- ❌ Usar `Animated` API core para animações 60fps — usar Reanimated.
- ❌ Usar `FlatList` para listas de dados — usar `FlashList`.
- ❌ Esquecer `estimatedItemSize` no `FlashList` (degrada perf).
- ❌ Não rodar `npm run tsc` antes de buildar (erro de tipo estoura
  no bundle em runtime, não em build).

## Quando não resolver aqui

- **Bug de código de feature** (auth, formulário, query) → skill `fix-bug`.
- **Criar/editar componente/tela** → skill `ui-ux`.
- **Vulnerabilidade de segurança** (token, cookie, HTTPS) → skill
  `security` (embora HTTPS em produção toque ambas).
- **Revisar conformidade com spec** → skill `spec-review`.

## Formato de resposta

Para setups/builds: comandos PowerShell prontos para rodar + o que
esperar de output + próximo passo. Para debugging: ler log, apontar
causa, aplicar fix mínimo, validar com comando que falhou. Para
config: mostrar diff do `app.json`/`eas.json`/`metro.config.js` antes
de editar. Sempre confirme em qual ambiente (emulador/device/prod) o
usuário está rodando antes de sugerir URL/comando.

## Regras de ouro

- Esse projeto usa **dev client**, nunca Expo Go. Confirmar isso em
  qualquer sugestão de "rodar o app".
- `EXPO_PUBLIC_*` é build-time: mudou `.env`, rebuildar bundle
  (`npm start --clear`). Em dev client nativo já instalado, basta
  reiniciar Metro.
- Em Windows sem Mac, iOS só via EAS Build na nuvem.
- Antes de culpar o código, confirmar que `npm run tsc` e `npm run
  lint` passam — muitos "bugs de build" são erro de tipo.
- Sempre prefira `npx expo install <pkg>` a `npm install <pkg>` para
  libs do universo Expo (garante versão compatível com SDK 52).
- Não edite `android/`/`ios/` direto sem entender prebuild. Use
  config plugins em `app.json` para persistir mudanças nativas.
- Após qualquer mudança em `app.json` plugins ou libs nativas,
  rebuildar dev client (`npm run android` ou EAS dev).
