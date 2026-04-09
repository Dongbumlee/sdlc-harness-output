# Architecture Overview

This document describes the architecture of the Web Tetris Game MVP — a client-only
single-page application built with React, TypeScript, Vite, and HTML5 Canvas.

For the full technology decision, see [ADR-001](../adr/ADR-001-tech-stack-and-architecture.md).
For the client-only MVP rationale, see [ADR-002](../adr/ADR-002-backend-deferral.md).

## Layered Architecture

The application follows a strict three-layer architecture. Dependencies flow inward — infrastructure
and presentation depend on the domain, never the reverse.

```mermaid
graph TB
    subgraph Presentation ["Presentation Layer (React)"]
        GP[GamePage]
        GC[GameCanvas]
        SP[ScorePanel]
        NP[NextPreview]
        HP[HoldPiece]
        CT[Controls]
        UGE[useGameEngine hook]
    end

    subgraph Domain ["Domain Layer (Pure TypeScript)"]
        GE[GameEngine]
        B[Board]
        T[Tetromino]
        WK[WallKick]
        BR[BagRandomizer]
        SC[Scoring]
        GR[Gravity]
        TY[Types / GameState]
    end

    subgraph Infrastructure ["Infrastructure Layer"]
        CR[CanvasRenderer]
        KC[KeyboardController]
        PA[PersistenceAdapter]
        LSA[LocalStorageAdapter]
    end

    GP --> UGE
    GP --> GC
    GP --> SP
    GP --> NP
    GP --> HP
    GP --> CT
    UGE --> GE
    GC --> CR
    GP --> KC
    CR --> TY
    KC --> TY
    LSA -.->|implements| PA
    GE --> B
    GE --> T
    GE --> WK
    GE --> BR
    GE --> SC
    GE --> GR
```

## Layer Descriptions

### Domain Layer — `src/domain/`

Pure TypeScript modules with **zero framework dependencies**. This layer owns all game rules
and can be tested in isolation without any browser or React APIs.

| Module | Responsibility |
|---|---|
| `types.ts` | Core type definitions — `GameState`, `GameAction`, `ActivePiece`, `BoardGrid`, `GamePhase` |
| `board.ts` | Grid operations — collision detection, piece locking, line clearing, drop row calculation |
| `tetromino.ts` | Shape definitions for all 7 pieces across 4 rotation states, cell position calculations |
| `wall-kick.ts` | SRS wall kick offset tables for JLSTZ and I pieces, rotation state transitions |
| `bag-randomizer.ts` | 7-bag randomizer — shuffles all 7 pieces, deals them, reshuffles to prevent droughts |
| `scoring.ts` | Score calculation — line clears (100/300/500/800 × level), soft/hard drop, back-to-back Tetris |
| `gravity.ts` | Level progression (every 10 lines), tick interval calculation, lock delay constants |
| `game-engine.ts` | Orchestrator — processes `GameAction` dispatches, manages gravity ticks, emits `GameState` snapshots |

### Infrastructure Layer — `src/renderer/`, `src/input/`, `src/persistence/`

Adapters that connect the domain to browser APIs. Each adapter depends on domain types
but the domain never imports from infrastructure.

| Module | Responsibility |
|---|---|
| `canvas-renderer.ts` | Reads `GameState` and draws the board, pieces, ghost piece, and grid to an HTML5 Canvas at 60fps |
| `keyboard-controller.ts` | Maps `KeyboardEvent` keys to `GameAction` values, handles attach/detach lifecycle |
| `persistence-adapter.ts` | Interface defining `saveHighScore()` / `getHighScores()` / `saveSettings()` / `getSettings()` |
| `local-storage-adapter.ts` | Implements `PersistenceAdapter` using browser `localStorage` with JSON serialization |

**Dependency Inversion:** The `PersistenceAdapter` interface allows swapping `LocalStorageAdapter`
for an `ApiPersistenceAdapter` in the stretch phase without changing any game logic.

### Presentation Layer — `src/components/`, `src/hooks/`

React components and hooks that compose the UI. The `useGameEngine` hook bridges the
domain engine to React's state system.

| Module | Responsibility |
|---|---|
| `useGameEngine` hook | Creates the `GameEngine`, runs the `requestAnimationFrame` game loop, subscribes to state changes |
| `GamePage.tsx` | Main layout — composes all panels, manages overlays (Start, Pause, Game Over), wires keyboard controller |
| `GameCanvas.tsx` | Wraps the `<canvas>` element, passes it to `CanvasRenderer` |
| `ScorePanel.tsx` | Displays score, level, and lines cleared |
| `NextPreview.tsx` | Shows the next 3 upcoming pieces |
| `HoldPiece.tsx` | Displays the currently held piece |
| `Controls.tsx` | Static keyboard controls reference panel |

## Data Flow

### Game Loop

```mermaid
sequenceDiagram
    participant KB as KeyboardController
    participant GE as GameEngine
    participant B as Board
    participant SC as Scoring
    participant Hook as useGameEngine
    participant CR as CanvasRenderer
    participant UI as React Components

    KB->>GE: dispatch(GameAction)
    GE->>B: isValidPosition / lockPiece / clearLines
    GE->>SC: calculateLineClearScore / calculateDropScore
    GE-->>Hook: notify listener (new GameState)
    Hook-->>UI: setState → re-render score/level/phase
    loop Every frame (requestAnimationFrame)
        Hook->>GE: tick(deltaMs)
        GE-->>Hook: notify if state changed
        CR->>CR: render(gameState) → draw to canvas
    end
```

### Action Processing

1. **Keyboard event** → `KeyboardController` maps key to `GameAction`
2. **Dispatch** → `GameEngine.dispatch(action)` processes the action
3. **Domain update** → Engine calls `Board`, `Scoring`, `Gravity` as needed
4. **State emission** → Engine notifies all subscribers with a new `GameState` snapshot
5. **Rendering** → `CanvasRenderer.render(state)` draws the board to canvas (60fps via rAF)
6. **UI update** → React re-renders `ScorePanel`, `NextPreview`, `HoldPiece` from new state

### Gravity Tick

1. `useGameEngine` calls `engine.tick(deltaMs)` each animation frame
2. Engine accumulates delta time against the current gravity interval
3. When accumulated time exceeds the interval → automatic `softDrop`
4. If piece lands → lock delay timer starts (500ms)
5. Movement/rotation resets the lock timer (up to 15 resets)
6. On lock → clear full rows, update score, check level up, spawn next piece
7. If spawn collides → transition to `gameover` phase

## Key Design Decisions

| Decision | Rationale |
|---|---|
| **Pure domain layer** | Game logic is testable without browser APIs. 109 domain tests run with zero mocks. |
| **PersistenceAdapter interface** | Dependency Inversion enables swapping localStorage for an API client in the stretch phase. |
| **Subscribe pattern** | `GameEngine.subscribe(listener)` decouples the engine from React. Any consumer can listen for state changes. |
| **Canvas for game board, React for UI** | Canvas provides pixel-level control and 60fps rendering for the game grid. React handles the surrounding UI efficiently. |
| **7-bag randomizer** | Standard Tetris Guideline randomization — prevents piece droughts while maintaining unpredictability. |
| **SRS wall kicks** | Industry-standard rotation system with 5 kick offsets per rotation, separate tables for I piece. |

## References

- [ADR-001: Tech Stack and Architecture](../adr/ADR-001-tech-stack-and-architecture.md)
- [ADR-002: Backend Deferral](../adr/ADR-002-backend-deferral.md)
- [Requirements](../requirements.md)
