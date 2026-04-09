# Web Tetris Game

A browser-based Tetris clone built with React, TypeScript, Vite, and HTML5 Canvas.
Runs entirely client-side — no backend required.

## Features

- **Classic Tetris gameplay** — 10×20 board, 7 standard tetrominoes with correct colors
- **SRS rotation system** — Super Rotation System with full wall kick tables
- **Ghost piece** — translucent preview showing where the active piece will land
- **Hold piece** — swap current piece to hold (once per drop)
- **Next preview** — shows the next 3 upcoming pieces
- **7-bag randomizer** — shuffled bags prevent long piece droughts
- **Scoring system** — line clears, soft/hard drop bonuses, back-to-back Tetris multiplier
- **Gravity & levels** — speed increases every 10 lines cleared
- **Lock delay** — 0.5s lock timer with up to 15 resets on movement
- **High score persistence** — saved to localStorage

## Tech Stack

| Technology | Purpose |
|---|---|
| [React 19](https://react.dev/) | UI shell — menus, panels, overlays |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe game logic and UI |
| [Vite](https://vite.dev/) | Dev server with HMR, production bundling |
| HTML5 Canvas | Game board rendering at 60fps |
| [Vitest](https://vitest.dev/) | Unit and component testing |
| [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) | Component tests |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (LTS recommended)
- npm (included with Node.js)

### Install & Run

```bash
cd src/TetrisWeb
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview   # preview the production build locally
```

### Run Tests

```bash
npm test              # run all tests once
npm run test:watch    # re-run tests on file changes
npm run test:coverage # run with coverage report
```

## Project Structure

```
src/TetrisWeb/
├── src/
│   ├── domain/           # Pure TypeScript game engine (no framework deps)
│   │   ├── types.ts          # Core type definitions (GameState, GameAction, etc.)
│   │   ├── board.ts          # Board grid operations (collision, locking, clearing)
│   │   ├── tetromino.ts      # Shape definitions and cell calculations
│   │   ├── wall-kick.ts      # SRS wall kick offset tables
│   │   ├── bag-randomizer.ts # 7-bag piece randomizer
│   │   ├── scoring.ts        # Score calculation (line clears, drops, B2B)
│   │   ├── gravity.ts        # Level progression and tick intervals
│   │   └── game-engine.ts    # Orchestrates all domain modules
│   ├── renderer/
│   │   └── canvas-renderer.ts # Draws game state to HTML5 Canvas at 60fps
│   ├── input/
│   │   └── keyboard-controller.ts # Maps keyboard events to game actions
│   ├── persistence/
│   │   ├── persistence-adapter.ts   # Storage interface (Dependency Inversion)
│   │   └── local-storage-adapter.ts # localStorage implementation
│   ├── hooks/
│   │   └── use-game-engine.ts # Bridges game engine to React state + game loop
│   ├── components/
│   │   ├── GamePage.tsx       # Main layout composing all UI elements
│   │   ├── GameCanvas.tsx     # Canvas wrapper component
│   │   ├── ScorePanel.tsx     # Score, level, lines display
│   │   ├── NextPreview.tsx    # Next pieces preview panel
│   │   ├── HoldPiece.tsx      # Hold piece display
│   │   └── Controls.tsx       # Keyboard controls reference panel
│   └── styles/
│       └── game.css           # Dark theme styles
└── tests/
    ├── domain/           # 7 test files — board, tetromino, wall-kick, bag, scoring, gravity, engine
    ├── components/       # 3 test files — GamePage, Controls, ScorePanel
    ├── hooks/            # use-game-engine tests
    ├── input/            # keyboard-controller tests
    ├── persistence/      # local-storage-adapter tests
    └── integration/      # End-to-end game flow tests
```

## Architecture

The project follows a **layered architecture** with strict dependency boundaries:

```
┌──────────────────────────────────────────┐
│         Presentation (React)             │
│  GamePage, ScorePanel, NextPreview, ...  │
│         useGameEngine hook               │
├──────────────────────────────────────────┤
│           Domain (Pure TypeScript)        │
│  GameEngine, Board, Tetromino, Scoring   │
│  WallKick, BagRandomizer, Gravity        │
├──────────────────────────────────────────┤
│         Infrastructure                   │
│  CanvasRenderer │ Keyboard │ Persistence │
└──────────────────────────────────────────┘
```

- **Domain** — Pure TypeScript with zero framework dependencies. Contains all game rules, state management, and scoring logic.
- **Infrastructure** — Depends on the domain layer (reads `GameState`, dispatches `GameAction`). Handles rendering, input, and storage.
- **Presentation** — React components that compose the UI. Uses `useGameEngine` hook to bridge the domain to React state.

See [ADR-001](docs/adr/ADR-001-tech-stack-and-architecture.md) for the full technology decision and [ADR-002](docs/adr/ADR-002-backend-deferral.md) for the client-only MVP rationale.

## Controls

| Key | Action |
|---|---|
| ← → | Move left / right |
| ↓ | Soft drop (accelerate down) |
| Space | Hard drop (instant placement) |
| ↑ | Rotate clockwise |
| Z | Rotate counter-clockwise |
| C | Hold piece |
| Esc | Pause / Resume |

## Scoring

| Lines Cleared | Points |
|---|---|
| 1 (Single) | 100 × level |
| 2 (Double) | 300 × level |
| 3 (Triple) | 500 × level |
| 4 (Tetris) | 800 × level |

**Bonuses:**
- Soft drop: +1 point per row
- Hard drop: +2 points per row
- Back-to-back Tetris: 1.5× multiplier

Level increases every 10 lines cleared. Gravity speed increases with each level.

## Stretch Goals

The following are planned for post-MVP phases. See [ADR-002](docs/adr/ADR-002-backend-deferral.md).

- Online leaderboard (FastAPI + Azure Cosmos DB)
- Audio / music
- Touch controls for mobile
- Multiplayer mode
- Themes and skins
- Replay recording
- Accessibility improvements

## Documentation

- [Architecture Overview](docs/architecture/overview.md)
- [ADR-001: Tech Stack and Architecture](docs/adr/ADR-001-tech-stack-and-architecture.md)
- [ADR-002: Backend Deferral](docs/adr/ADR-002-backend-deferral.md)
- [Requirements](docs/requirements.md)

## License

MIT License — Copyright (c) Microsoft Corporation.
