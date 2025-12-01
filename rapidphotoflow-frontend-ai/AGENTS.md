# Fusion Starter

A production-ready full-stack React application template with integrated Express server, featuring React Router 6 SPA mode, TypeScript, Vitest, Zod and modern tooling.


## Tech Stack

- **PNPM**: Prefer pnpm
- **Frontend**: React 18 + React Router 6 (spa) + TypeScript + Vite + TailwindCSS 3
- **Backend**: Express server integrated with Vite dev server
- **Testing**: Vitest
- **UI**: Radix UI + TailwindCSS 3 + Lucide React icons

## Project Structure

```
src/
├── app/
│   ├── App.tsx               # Root component
│   ├── layout/               # Layout containers (Sidebar, Topbar, etc. features should be render inside layout using routes)
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   ├── routes/               # Route definitions
│   │   ├── index.tsx
│   │   └── ProtectedRoute.tsx
│   ├── providers/            # React Query, Theme, Auth providers
│   │   ├── QueryProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── AuthProvider.tsx
│   ├── config/               # Environment variables, constants
│   └── styles/               # Global CSS/Tailwind config
│
├── lib/
│   ├── api/                  # axios client, get, post, put , delete, methods
│   │   └── apiService.ts
│   ├── hooks/                # global reusable hooks
│   ├── ui/                   # shared UI (Button, Input, Modal)
│   ├── utils/                # formatters, helpers
│   ├── constants/            # app-wide constants
│   └── types/                # shared TS types
│
├── features/
│   ├── login/
│   │   ├── components/       # UI components (Presenter component ex, UserCard, Avatar)
│   │   ├── dialogs/          # Feature-specific modals
│   │   ├── hooks/            # useUserProfile(), etc.
│   │   ├── services/         # Business logic layer
│   │   ├── api/              # API calls for this feature
│   │   ├── models/           # Types, enums, constants
│   │   └── Login.tsx         # Entry point (exported feature)
│   │
│   ├── dashboard/
│   │   ├── components/
│   │   ├── dialogs/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── api/
│   │   ├── models/
│   │   └── Dashboard.tsx
│   │
│   └── user-management/
│       ├── components/
│       ├── dialogs/
│       ├── hooks/
│       ├── services/
│       ├── api/
│       ├── models/
│       └── UserManagement.tsx
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── .env.example               # Example environment file
├── tsconfig.json              # TypeScript configuration
├── vite.config.ts             # Vite configuration
└── tailwind.config.ts         # Tailwind theme configuration
```

## DO

- Use functional component with hook like  `Login.tsx`
- Use functional components + hooks
- Use strict TypeScript everywhere (noImplicitAny, strictNullChecks)
- Prefer const assertions for immutables
- Use readonly for non-mutable properties
- Explicitly type all function return values
- Define Zod schemas for API contracts
- Prefer React Query for data fetching

## Don't

- Don’t use inline styles
- Don’t use any
- Avoid class-based components
- Don’t hardcode environment-dependent values in code

## Code Quality

Tooling
- ESLint + Prettier (configured for React, TS, Tailwind)
- Husky for pre-commit hooks
- lint-staged to lint only changed files

```bash
pnpm lint         # Run ESLint
pnpm format       # Run Prettier
pnpm prepare      # Setup Husky hooks
Commitlint + Conventional Commits for semantic commits
```

### Best Practices

- Use `const` assertions for immutable data
- Use `readonly` for properties that shouldn't change
- Prefer `unknown` over `any`
- Use strict TypeScript configuration
- Define explicit return types for public methods

### Component Types
#### Container Components (Smart Components)

- **Location**: `features/` folder for routed components
- **Responsibilities**:
  - Handle business logic and data fetching
  - Manage component state and user interactions
  - Coordinate with services, facades, and state management
  - Pass data down to presenter components
  - Handle routing and navigation

#### Presenter Components (Dumb Components)  

- **Location**: `components/` folder for reusable UI components
- **Responsibilities**:
  - Focus purely on presentation and UI rendering
  - Receive data through `props` properties
  - Communicate user interactions through callback props (e.g. onClick, onChange)
  - No business logic or direct service dependencies
  - Reusable across different features

### Styling System

- **Primary**: TailwindCSS 3 utility classes
- **Theme and design tokens**: Configure in `src/app/config/global.css` 
- **UI components**: Pre-built library in `src/lib/ui/`
- **Utility**: `cn()` function combines `clsx` + `tailwind-merge` for conditional classes

```typescript
// cn utility usage
className={cn(
  "base-classes",
  { "conditional-class": condition },
  props.className  // User overrides
)}
```

## Path aliases:

   - "@layout/*": ["app/layout/*"],
   - "@routes/*": ["app/routes/*"],
   - "@hooks/*": ["lib/hooks/*"],
   - "@ui/*": ["lib/ui/*"],
   - "@components/*": ["features/*/components/*"],
   - "@services/*": ["features/*/services/*"]

## Accessibility & Performance

- Follow WCAG 2.1 AA accessibility standards
- Lazy-load heavy routes/components
- Optimize images (Vite image plugin)
- Use React’s Suspense + Error Boundaries
- Enable React.StrictMode

## Development Commands

```bash
pnpm dev        # Start dev server (client + server)
pnpm build      # Production build
pnpm start      # Start production server
pnpm typecheck  # TypeScript validation
pnpm test          # Run Vitest tests
```

## Adding Features

### Add new colors to the theme

Open `src/app/config/global.css` and `tailwind.config.ts` and add new tailwind colors.


## Production Deployment

- **Standard**: `pnpm build`
- **Binary**: Self-contained executables (Linux, macOS, Windows)
- **Cloud Deployment**: Use either Netlify or Vercel via their MCP integrations for easy deployment. Both providers work well with this starter template.

## Architecture Notes

- Single-port development with Vite + Express integration
- TypeScript throughout (client, server, shared)
- Full hot reload for rapid development
- Production-ready with multiple deployment options
- Comprehensive UI component library included
- Type-safe API communication via shared interfaces
- feature based architecture
