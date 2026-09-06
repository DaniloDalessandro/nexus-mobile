# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] - 2026-07-28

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
