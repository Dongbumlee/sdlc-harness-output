# Web Tetris Game — Requirements

## 1. Overview

Build a browser-based Tetris game using React 18, TypeScript 5, Vite, and HTML5 Canvas.
MVP runs entirely client-side — no backend required.

## 2. Core Gameplay

### 2.1 Board
- 10 columns × 20 rows grid.
- Cells are either empty or filled with a colored block.

### 2.2 Tetrominoes (7 standard pieces)

| Piece | Color |
|---|---|
| I | Cyan |
| O | Yellow |
| T | Purple |
| S | Green |
| Z | Red |
| J | Blue |
| L | Orange |

- Each piece spawns at the top-center of the board.
- Random piece selection uses **7-bag randomizer** (shuffle all 7, deal them, then reshuffle — prevents long droughts).

### 2.3 Movement

| Action | Key |
|---|---|
| Move left | Arrow Left |
| Move right | Arrow Right |
| Soft drop (accelerate down) | Arrow Down |
| Hard drop (instant placement) | Space |
| Rotate clockwise | Arrow Up / X |
| Rotate counter-clockwise | Z |

- **Wall kick**: If rotation collides, try offset positions using **SRS (Super Rotation System)**.

### 2.4 Line Clearing
- A fully filled row is cleared and rows above shift down.
- Multiple rows cleared simultaneously score higher.
- Cleared rows flash briefly before disappearing.

### 2.5 Gravity / Speed
- Piece falls one row per tick.
- Tick interval decreases as level increases.
- Level increases every 10 lines cleared.
- Starting level: configurable (default 1).

### 2.6 Lock Delay
- Piece locks in place 0.5s after landing.
- Moving or rotating resets the lock timer (max 15 resets).

### 2.7 Game Over
- Triggered when a new piece cannot spawn without collision.
- Board freezes, game over message displayed.

## 3. Scoring

| Lines Cleared | Points |
|---|---|
| 1 line (Single) | 100 × level |
| 2 lines (Double) | 300 × level |
| 3 lines (Triple) | 500 × level |
| 4 lines (Tetris) | 800 × level |

**Bonuses:**
- Soft drop: +1 point per row.
- Hard drop: +2 points per row.
- Back-to-back Tetris: 1.5× multiplier.

## 4. UI Layout

### 4.1 Game Area (center)
- The 10×20 grid rendered with visible cell borders.
- **Ghost piece**: translucent preview showing where the active piece will land.

### 4.2 Side Panels
- **Next piece preview**: show next 1–3 pieces.
- **Hold piece display**: swap current piece to hold (once per drop).
- **Counters**: Score, level, and lines cleared.

### 4.3 Controls
- Start / Pause / Restart buttons.
- Keyboard controls (per §2.3).

## 5. Visual

- Clean, minimal design — dark background, bright blocks.
- Smooth piece movement via `requestAnimationFrame`.
- Row clear animation (flash or dissolve).
- Responsive layout — playable on desktop and mobile viewports.

## 6. Technical Requirements

- **Stack**: React 18, TypeScript 5, Vite, HTML5 Canvas.
- **Rendering**: Target 60fps.
- **Browsers**: Chrome, Firefox, Safari, Edge (latest versions).
- **Responsive**: Min width 320px.
- **Input**: Keyboard only (MVP). Touch deferred to stretch.
- **Audio**: Deferred to stretch.

## 7. Persistence

- High score saved to `localStorage`.
- Game state recovery on page reload: optional / stretch.

## 8. Functional Requirements Checklist

| ID | Requirement | Section | MVP |
|---|---|---|---|
| FR-01 | 10×20 game board with visible cell borders | §2.1 | ✅ |
| FR-02 | 7 standard tetrominoes with correct colors | §2.2 | ✅ |
| FR-03 | 7-bag randomizer for piece selection | §2.2 | ✅ |
| FR-04 | Piece spawns at top-center of board | §2.2 | ✅ |
| FR-05 | Left/right movement via Arrow keys | §2.3 | ✅ |
| FR-06 | Soft drop (Arrow Down), hard drop (Space) | §2.3 | ✅ |
| FR-07 | Clockwise rotation (Up/X), counter-clockwise (Z) | §2.3 | ✅ |
| FR-08 | SRS wall kick system | §2.3 | ✅ |
| FR-09 | Full row clearing with rows above shifting down | §2.4 | ✅ |
| FR-10 | Multi-line clear with flash animation | §2.4 | ✅ |
| FR-11 | Gravity increases with level (every 10 lines) | §2.5 | ✅ |
| FR-12 | Configurable starting level (default 1) | §2.5 | ✅ |
| FR-13 | Lock delay: 0.5s after landing, max 15 resets | §2.6 | ✅ |
| FR-14 | Game over when new piece cannot spawn | §2.7 | ✅ |
| FR-15 | Ghost piece (translucent landing preview) | §4.1 | ✅ |
| FR-16 | Next piece preview (1–3 pieces) | §4.2 | ✅ |
| FR-17 | Hold piece (swap once per drop) | §4.2 | ✅ |
| FR-18 | Score, level, lines counters | §4.2 | ✅ |
| FR-19 | Start / Pause / Restart buttons | §4.3 | ✅ |
| FR-20 | Scoring: 100/300/500/800 × level for 1/2/3/4 lines | §3 | ✅ |
| FR-21 | Soft drop: +1/row; Hard drop: +2/row | §3 | ✅ |
| FR-22 | Back-to-back Tetris: 1.5× multiplier | §3 | ✅ |
| FR-23 | High score persisted to localStorage | §7 | ✅ |

## 9. Non-Functional Requirements

| ID | Requirement | Section |
|---|---|---|
| NFR-01 | 60fps rendering target | §6 |
| NFR-02 | Cross-browser: Chrome, Firefox, Safari, Edge (latest) | §6 |
| NFR-03 | Responsive: min width 320px | §6 |
| NFR-04 | Keyboard input support | §6 |
| NFR-05 | Dark background, bright blocks — clean minimal design | §5 |
| NFR-06 | Smooth piece movement (requestAnimationFrame) | §5 |
| NFR-07 | Row clear animation (flash or dissolve) | §5 |

## 10. Stretch Goals (post-MVP)

| Feature | Dependencies |
|---|---|
| Online leaderboard | FastAPI backend + Cosmos DB |
| Audio/music with mute toggle | Web Audio API or `<audio>` |
| Touch controls for mobile | Swipe + tap gesture detection |
| Multiplayer (garbage lines) | WebSocket server |
| Themes / skins selector | CSS variables or Canvas themes |
| Replay recording and playback | Game state serialization |
| Accessibility (screen reader, high-contrast) | ARIA live regions, CSS |
| Game state recovery on reload | localStorage serialization |
