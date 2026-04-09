# ADR-001: Tech Stack and Architecture for Web Tetris Game

## Metadata
- **Status:** Accepted
- **SDLC Phase:** Phase 2 — Design
- **Date:** 2026-04-08
- **Author:** Team (via SDLC workflow)

## Context

We are building a browser-based Tetris game. The requirements call for classic Tetris gameplay
(7-bag randomizer, SRS wall kicks, lock delay, ghost piece, hold piece, scoring) with a clean
responsive UI, 60fps Canvas rendering, and keyboard input.

The requirements document states "Pure HTML + CSS + JavaScript (no framework required)" but also
notes "use a lightweight framework if preferred." The SDLC workspace is pre-configured with
React 18, TypeScript 5, Vite, and HTML5 Canvas.

A decision is needed on which tech stack to use for the MVP frontend.

## Problem / Requirements

### Functional Requirements
- FR-01 through FR-23: Full Tetris gameplay (board, tetrominoes, movement, rotation with SRS, line clearing, scoring, ghost piece, hold, next preview, persistence).
- See `docs/requirements.md` for the complete list.

### Non-Functional Requirements
- NFR-01: 60fps rendering via `requestAnimationFrame`
- NFR-02: Cross-browser support (Chrome, Firefox, Safari, Edge latest)
- NFR-03: Responsive layout (min width 320px)
- NFR-04: Keyboard input (touch deferred to stretch)
- NFR-05: Clean minimal design — dark background, bright blocks
- NFR-06: Smooth animations for piece movement and row clearing

### Constraints
- MVP is client-only — no backend, no Azure dependencies.
- All source code under `src/TetrisWeb/` per SDLC conventions.
- Must be testable with Vitest (TS) and Vitest + React Testing Library (TSX).

## Design / Implementation

### Decision: React 18 + TypeScript 5 + Vite + HTML5 Canvas

**Architecture**: Hybrid — React handles the UI shell (menus, panels, buttons, score display)
while the game board renders to an HTML5 Canvas element via `requestAnimationFrame`.

**Layered structure (MVP):**

| Layer | Technology | Responsibility |
|---|---|---|
| **Domain** | Pure TypeScript | Game engine — board, tetrominoes, SRS wall kicks, scoring, gravity, bag randomizer, game state machine. No React or framework dependencies. |
| **Infrastructure — Renderer** | HTML5 Canvas API | Reads game state, draws board/pieces/ghost/animations at 60fps. |
| **Infrastructure — Input** | `KeyboardEvent` listeners | Maps keyboard events to game commands (moveLeft, rotate, drop, etc.). |
| **Infrastructure — Persistence** | `localStorage` | Saves/loads high scores behind an adapter interface. |
| **Presentation — UI Shell** | React 18 + JSX | `GamePage`, `ScorePanel`, `NextPreview`, `HoldPiece`, `Controls`, `SettingsModal`. Wraps `<canvas>` via `useGameEngine` hook. |
| **Build** | Vite | Dev server with HMR, production bundling. |

### Project structure

```
src/TetrisWeb/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── domain/          # Pure TS — no React
│   │   ├── types.ts
│   │   ├── board.ts
│   │   ├── tetromino.ts
│   │   ├── wall-kick.ts
│   │   ├── bag-randomizer.ts
│   │   ├── scoring.ts
│   │   ├── gravity.ts
│   │   ├── game-state.ts
│   │   └── game-engine.ts
│   ├── renderer/
│   │   ├── canvas-renderer.ts
│   │   └── animations.ts
│   ├── input/
│   │   └── keyboard-controller.ts
│   ├── persistence/
│   │   ├── persistence-adapter.ts
│   │   └── local-storage-adapter.ts
│   ├── hooks/
│   │   └── use-game-engine.ts
│   ├── components/
│   │   ├── GamePage.tsx
│   │   ├── GameCanvas.tsx
│   │   ├── ScorePanel.tsx
│   │   ├── NextPreview.tsx
│   │   ├── HoldPiece.tsx
│   │   ├── Controls.tsx
│   │   └── SettingsModal.tsx
│   └── styles/
│       └── game.css
└── tests/
    ├── domain/
    │   ├── board.test.ts
    │   ├── tetromino.test.ts
    │   ├── bag-randomizer.test.ts
    │   ├── scoring.test.ts
    │   ├── gravity.test.ts
    │   ├── wall-kick.test.ts
    │   └── game-engine.test.ts
    ├── renderer/
    │   └── canvas-renderer.test.ts
    ├── components/
    │   ├── ScorePanel.test.tsx
    │   ├── NextPreview.test.tsx
    │   └── Controls.test.tsx
    └── integration/
        └── game-flow.test.ts
```

### Key data flows

**Game loop:**
```
Input Event → KeyboardController → GameEngine.dispatch(action)
           → GameEngine updates Board, Scoring, Gravity
           → New GameState emitted
           → CanvasRenderer.draw(gameState)     [60fps via rAF]
           → React re-renders score/level       [via state hook]
```

**Gravity tick:**
```
setInterval(tick, tickInterval)
  → GameEngine.dispatch("gravityDrop")
  → if landed + lock delay expired → lock piece, spawn next
  → if full rows → clear, update score, check level up
  → if spawn collision → GameOver
```

## Alternatives Considered

### Alternative 1: Vanilla HTML + CSS + JS (no framework, no TypeScript)
- **Description:** Pure browser APIs, no build step.
- **Pros:** Zero dependencies, smallest bundle, matches requirements §6 literally.
- **Cons:** No type safety for complex game logic (SRS tables, collision detection). No component reuse for UI panels. Testing requires custom DOM setup. SDLC quality instructions for `.ts`/`.tsx` don't apply.
- **Rejected because:** Loses type safety and testability guardrails that the SDLC workspace provides. Stretch goals (multiplayer, themes) become significantly harder.

### Alternative 2: TypeScript + Vite + Canvas (no React)
- **Description:** Use TypeScript and Vite for DX but render everything (including UI) with Canvas or raw DOM.
- **Pros:** Type safety without framework overhead.
- **Cons:** Must manually build all UI elements (menus, score panels, settings modal) in Canvas or raw DOM manipulation. Touch controls harder without component abstraction.
- **Rejected because:** React adds minimal overhead (~40KB gzipped) but provides significant UI productivity for the non-game elements. The domain/renderer layers are already framework-free.

### Alternative 3: Phaser.js game framework
- **Description:** Use a dedicated game framework with built-in game loop, input, scenes.
- **Pros:** Rich feature set for games (sprites, physics, audio, scenes).
- **Cons:** ~1MB dependency, not listed in copilot-instructions.md, no SDLC reference pattern, overkill for Tetris grid mechanics.
- **Rejected because:** Violates the rule "do not introduce new frameworks without being explicitly requested." Tetris doesn't need physics or sprite sheets.

## Testing Strategy

| Layer | Framework | What to test |
|---|---|---|
| Domain | Vitest | Board collision, rotation + SRS kicks, scoring math, bag randomizer distribution, gravity/level progression, lock delay, game over detection |
| Renderer | Vitest + Canvas mock | Correct draw calls for game state, ghost piece, animation triggers |
| React UI | Vitest + RTL | Score display updates, button interactions, keyboard event wiring |
| Integration | Vitest | Full game flow: spawn → move → rotate → drop → clear → score → level up → game over |

Target: 90%+ coverage on domain layer.

## RAI / Risk Considerations
- No AI features in MVP — no RAI concerns.
- No user data collection — no privacy concerns.
- If leaderboard is added (stretch), player data handling will need a separate RAI review.

## SDLC Impact by Phase

| Phase | Impact |
|---|---|
| 3 (Scaffolding) | Scaffold `src/TetrisWeb/` with Vite + React + TS. Add vitest.config.ts. |
| 4 (Implementation) | Build domain layer first, then renderer, then React UI. ~20 files. |
| 5 (Documentation) | This ADR + README + keyboard controls reference. |
| 6 (QA) | Unit tests for domain (90%+). Manual cross-browser + mobile responsive testing. |

## References
- [Tetris Guideline (fan wiki)](https://tetris.wiki/Tetris_Guideline) — SRS rotation system, scoring, gravity tables.
- [copilot-instructions.md](/.github/copilot-instructions.md) — project configuration.
