# TetrisWeb — Developer Guide

Frontend SPA for the Web Tetris Game. React 19 + TypeScript + Vite + HTML5 Canvas.

## npm Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start Vite dev server with HMR |
| `build` | `npm run build` | Type-check with `tsc` then build for production |
| `preview` | `npm run preview` | Serve the production build locally |
| `test` | `npm test` | Run all tests once with Vitest |
| `test:watch` | `npm run test:watch` | Re-run tests on file changes |
| `test:coverage` | `npm run test:coverage` | Run tests with coverage report |

## Development Workflow

1. `npm install` — install dependencies
2. `npm run dev` — start the dev server at `http://localhost:5173`
3. Edit source files in `src/` — Vite HMR applies changes instantly
4. `npm test` — run the test suite before committing
5. `npm run build` — verify the production build compiles cleanly

## Testing Strategy

The test suite covers all layers of the application:

| Layer | Test Files | Framework | What's Tested |
|---|---|---|---|
| **Domain** | 7 files | Vitest | Board collision/clearing, tetromino shapes, SRS wall kicks, bag randomizer distribution, scoring math, gravity/level progression, game engine state machine |
| **Infrastructure** | 2 files | Vitest | Keyboard controller key mapping and lifecycle, localStorage adapter serialization and error handling |
| **Hooks** | 1 file | Vitest + RTL `renderHook` | `useGameEngine` — state initialization, dispatch, game loop lifecycle |
| **Components** | 3 files | Vitest + React Testing Library | `GamePage` overlays and accessibility, `ScorePanel` display formatting, `Controls` panel rendering |

**Test summary:** 150 tests across 13 test files.

### Test organization

Tests mirror the source structure:

```
tests/
├── domain/
│   ├── bag-randomizer.test.ts   # 12 tests
│   ├── board.test.ts            # 12 tests
│   ├── game-engine.test.ts      # 30 tests
│   ├── gravity.test.ts          # 14 tests
│   ├── scoring.test.ts          #  8 tests
│   ├── tetromino.test.ts        # 16 tests
│   └── wall-kick.test.ts        # 17 tests
├── components/
│   ├── Controls.test.tsx        #  4 tests
│   ├── GamePage.test.tsx        #  5 tests
│   └── ScorePanel.test.tsx      #  4 tests
├── hooks/
│   └── use-game-engine.test.ts  #  5 tests
├── input/
│   └── keyboard-controller.test.ts # 5 tests
├── persistence/
│   └── local-storage-adapter.test.ts # 11 tests (high scores + settings)
└── integration/
```

### Test conventions

- **Arrange–Act–Assert** structure in every test
- Descriptive test names that reference requirement IDs where applicable (e.g., `"should define lock delay as 500ms (FR-08)"`)
- Domain tests use no mocks — pure function testing
- Component tests use React Testing Library with user-centric queries (`getByRole`, `getByText`)
- Infrastructure tests mock browser APIs (`localStorage`, `addEventListener`)

## Code Quality

- **TypeScript strict mode** enabled (`tsconfig.json`)
- **Vitest** for fast, Vite-native test execution
- Quality instruction files in `.github/instructions/`:
  - `code-quality-ts.instructions.md` — TypeScript conventions
  - `code-quality-tsx.instructions.md` — React component conventions
  - `test-quality-ts.instructions.md` — Test conventions
  - `test-quality-tsx.instructions.md` — Component test conventions

## Key Dependencies

| Package | Version | Purpose |
|---|---|---|
| `react` | ^19.2.5 | UI framework |
| `react-dom` | ^19.2.5 | DOM rendering |
| `vite` | ^8.0.4 | Build tool |
| `vitest` | ^4.1.3 | Test framework |
| `@testing-library/react` | ^16.3.2 | Component testing |
| `@testing-library/user-event` | ^14.6.1 | User interaction simulation |
| `@testing-library/jest-dom` | ^6.9.1 | DOM assertion matchers |
| `typescript` | ~6.0.2 | Type checking |
