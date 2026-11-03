# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

## [1.3.0] - 2026-11-02

Android `versionCode` 4 (`runtimeVersion` 1.3.0). Requires backend v1.6.0 or later.

### Added

- **In-app purchases count on the backend**: after a purchase or restore, the app calls `POST /accounts/subscription/verify/`, so the subscription is recognized on the website and the server. The RevenueCat user is switched on login and cleared on logout and account deletion (#7).
- **"Encerrar todas as sessões"** really signs out every device (`POST /accounts/logout-all/`) (#6).
- **Free-plan banner** above the tab bar, shown once per login (#1).
- Tests for `notificationStore` actions, `themeStore`, `ErrorBoundary`, `Toast` and `Skeletons`; coverage now above the 60% threshold (#2).

### Removed

- 2FA, biometrics and "Perfil profissional" screens, which had no backend behind them (#6).
- Unused "Criar quiz com IA" sheet (#5).

### Fixed

- Ranking podium shows with a single participant; menu shows the real app version (#5).
- Components created during render in `QuizCard`, `CreateQuizWithAiSheet` and the Help screen were re-mounted on every render and lost their internal state (#2).
- `trocar-senha` uses `useWatch` (React Compiler compatible) (#2).

### Infrastructure

- CI green again: ESLint, Prettier, `tsc` and Jest coverage all pass (#2).
- CI runs once per push and cancels outdated runs; `.gitattributes` enforces LF; unused prototypes and screenshots removed (#3).

## [1.2.0] - 2026-10-27

Android `versionCode` 3.

### Added

- Native Google sign-in (`@react-native-google-signin`).

### Changed

- Home screen and subscription adjustments.

## [1.1.0] - 2026-09-26

Android `versionCode` 2. First build with OTA updates (`runtimeVersion` 1.1.0).

### Added

- **Live Quiz** with WebSocket: create, join, play and ranking.
- Account deletion flow.
- Plan selection carousel on sign-up.
- EAS OTA updates.

### Changed

- Free plan is now permanent (trial period removed).
- A 403 response opens `/paywall` instead of showing a toast.

The items below were added on 2026-07-28 and shipped in this same build.

### Added

- **Test suite — API coverage** (`__tests__/api/`): 7 new test files with 114 tests covering every function in every API module:
  - `auth.test.ts` — `login`, `register`, `forgotPassword`, `resetPassword`, `changePassword`, `logout`
  - `simulados.test.ts` — `list`, `meus`, `disponiveis`, `detail`, `stats`, `create`, `update`, `delete`, `incorporate`, `removeIncorporated`, `ranking`, `og`, `validate`, `invites`, `sendInvite`, `revokeInvite`, `respondInvite`, `myInvites`, `mySentInvites`
  - `catalog.test.ts` — `disciplines`, `natures`, `tags`, `bancas`, `scoringRules`, `notices`, `dismissNotice`
  - `participation.test.ts` — `start`, `answer` (with/without optionId), `finish`, `gabarito`, `myPerformance`, `feedback` (with/without history)
  - `profile.test.ts` — `update`, `getAvatars`, `updateAvatar`, `academic` CRUD, `certifications` CRUD, `languages` CRUD, `professional` CRUD
  - `studyPlan.test.ts` — `list`, `detail`, `delete`, `toggleTopic`, `analyzeEdital` (FormData via direct fetch), `analyzeStatus`, `generate`, `generateStatus`, `generateFromQuiz` (incl. 409 conflict), `generateFromQuizStatus`
  - `notificationsApi.test.ts` — `list`, `markRead`, `markAllRead`, `delete`, notification type classification

### Fixed

- **Simulados navigation**: `QuizCard` `onPress` now navigates to `/informacoes` instead of directly to `/participar`, preserving the correct user flow of reviewing quiz details before starting
- **Quiz active state**: `informacoes.tsx` now computes `isActive` by checking `is_active`, `status === 'published'` and the `start_date`/`end_date` window. The CTA button displays `Encerrado` and is disabled when the quiz is outside its active period
- **Participar error state**: The loading screen in `participar.tsx` now shows the real API error message, hides the spinner, and renders a back button (`ArrowLeft`) when `startMutation` fails
- **React hooks compliance** (`informacoes.tsx`):
  - `KPI` extracted to a module-level component to satisfy `react-hooks/static-components`
  - All hook calls (`useMemo`) moved before early returns to satisfy `react-hooks/rules-of-hooks`
  - `Date.now()` replaced with `new Date().getTime()` inside a pure utility function `getIsActive()` to satisfy `react-hooks/purity`
  - Import order corrected to satisfy `import/first`

### Infrastructure

- **Jest**: Added `react-native-worklets` to `transformIgnorePatterns` to resolve an ESM `SyntaxError` when importing `react-native-reanimated/mock` in integration tests

---

## [1.0.0] - 2026-06-01

### Added

- Initial release: complete Quizzical Brain Builder mobile app
- 10 sprints delivered: auth, simulados, convites, notificações, perfil, admin, IA (PDF + SSE streaming), plano de estudos, push notifications, deep links
- 252 unit tests across 23 suites (utils, components, stores, API fixtures, screens)
- CI/CD pipeline with lint + typecheck + test coverage gates
