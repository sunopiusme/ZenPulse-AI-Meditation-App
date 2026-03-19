# Technical Specification

Ключевые слова `MUST`, `SHOULD`, `MAY` интерпретируются по BCP 14 / RFC 8174, когда записаны в верхнем регистре.

## Stack

- Framework: `Expo 55`
- UI runtime: `React Native 0.83`
- Routing: `Expo Router`
- Language: `TypeScript`
- Styling: `StyleSheet` + design tokens
- Safe area: `react-native-safe-area-context`
- Visual layer: `expo-linear-gradient`
- Linting: `eslint` + `eslint-config-expo`

## Dependency Policy

- The prototype MUST keep dependency surface minimal.
- The prototype MUST avoid heavyweight UI kits unless they remove meaningful implementation risk.
- The prototype SHOULD prefer first-party Expo packages for routing and visual primitives.
- Direct runtime imports MUST be declared explicitly in `package.json`.

## Architecture

### Routing

- `app/_layout.tsx` hosts global providers and stack configuration.
- `app/index.tsx` redirects the entry path to `/library`, which is the `Meditations` tab in the UI.
- `app/(tabs)/library/index.tsx`, `app/paywall.tsx`, `app/ai-mood.tsx`, `app/session/[id].tsx` are the primary product routes.

### State Model

- Subscription state is held in a local React context.
- `SubscriptionState`:
  - `isSubscribed: boolean`
  - `selectedPlan: "monthly" | "yearly"`
  - `unlockedAt?: string`
- Persistence is not required for v1.

### Meditation Catalog

- Catalog data is local and typed.
- Each session MUST define:
  - stable `id`
  - `title`
  - `durationMin`
  - `category`
  - `premium`
  - local `coverAsset`
  - `accentRole`

### AI Adapter Contract

- `AffirmationProvider` MUST expose `generate(input) -> Promise<AffirmationResult>`.
- v1 MUST use `MockAffirmationProvider`.
- A live provider SHOULD only be introduced via backend proxy.
- A direct mobile-client OpenAI key flow MUST NOT be used for production architecture.

## Responsive Rules

- Screens MUST rely on safe-area boundaries from `react-native-safe-area-context`.
- Layout SHOULD adapt using `useWindowDimensions` instead of hardcoded screen widths.
- Long text blocks MUST define readable line height and controlled density.
- The `Meditations` screen MAY use `ScrollView` for the current small static catalog and SHOULD switch to `FlatList` if the list grows meaningfully.

## Visual Rules

- Base palette uses `ink / teal / gold / fog`.
- Screens SHOULD feel premium and editorial, not generic template UI.
- Primary CTA MUST remain visible and tappable on small screens.

## Quality Gates

- `npm run typecheck` MUST pass.
- `npm run lint` MUST pass.
- Manual smoke flow MUST cover:
  - entry to `Meditations` while unsubscribed;
  - plan switching;
  - unlock action;
  - locked cards behavior;
  - premium session open after unlock;
  - AI mood generation;
  - small-screen visual check.
