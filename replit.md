# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── workout-tracker/    # Smart Fit Pro — Expo Mobile App
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Smart Fit Pro — Workout Tracker App

Mobile app built with Expo (React Native) at `artifacts/workout-tracker`.

### Features
- **Dashboard**: Overview with stats, progress bar, workout split cards
- **Treinos (Exercises)**: Tabs for Workout A, B, C with add/edit/delete exercises
  - Load management: current load + target load with animated progress bar
  - Video tutorial links (YouTube) per exercise
  - Glassmorphism card design
- **Evolução (Progress)**: Photo gallery with camera + library upload
  - Captions for each photo
  - Full-screen modal viewer

### Design System
- Full dark mode (`#080810` background)
- Neon blue accent (`#00C8FF`), green (`#00FF88`), purple (`#9B5DE5`)
- Glassmorphism cards using `expo-linear-gradient`
- Inter font family
- Animated progress bars with `react-native-reanimated`

### Persistence
- `@react-native-async-storage/async-storage` — all data saved locally on device

### Packages (workout-tracker specific)
- `expo-linear-gradient` — glassmorphism gradient effects
- `expo-image-picker` — camera + library photo uploads
- `expo-haptics` — haptic feedback
- `@expo-google-fonts/inter` — Inter typography

## API Server

Express 5 server at `artifacts/api-server`. Routes use Zod validation.

## TypeScript & Composite Projects

Every lib package extends `tsconfig.base.json` with `composite: true`. The root `tsconfig.json` lists all lib packages as project references.

- `pnpm run build` — runs typecheck then builds all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`
