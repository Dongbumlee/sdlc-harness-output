# ADR-002: Backend Deferral — Client-Only MVP

## Metadata
- **Status:** Accepted
- **SDLC Phase:** Phase 2 — Design
- **Date:** 2026-04-08
- **Author:** Team (via SDLC workflow)

## Context

The Tetris game requirements (§1, §6) state "no server required — runs entirely client-side" and
"no backend — all logic runs in the browser." The stretch goals (§8) include an online leaderboard
that "requires backend."

The SDLC workspace `copilot-instructions.md` was initially configured with FastAPI, Cosmos DB,
Blob Storage, and Container Apps — infrastructure suited for a full-stack application.

A decision is needed on when and how to introduce the backend.

## Problem / Requirements

### Functional Requirements (MVP)
- FR-23: High score persisted to localStorage — no server needed.

### Functional Requirements (Stretch — triggers backend)
- Stretch-01: Online leaderboard (requires server-side score validation + storage).
- Stretch-02: Player profiles and game statistics.
- Stretch-03: Multiplayer (requires WebSocket server).

### Non-Functional Requirements
- NFR: MVP must work with zero network requests — fully offline-capable.

### Constraints
- SDLC convention: backend would live in `src/TetrisAPI/` using `python_api_application_template`.
- Azure libraries: `sas-cosmosdb` for Cosmos DB, `sas-storage` for Blob Storage (per reference catalog).

## Design / Implementation

### Decision: Two-Phase Delivery

**Phase 1 — MVP (current scope):**
- Client-only React SPA at `src/TetrisWeb/`.
- High scores saved to `localStorage` via a `PersistenceAdapter` interface.
- No FastAPI, no Cosmos DB, no Azure services, no deployment.
- Runs locally via `npm run dev` (Vite dev server).

**Phase 2 — Stretch goals (future scope):**
- Add `src/TetrisAPI/` scaffolded from `python_api_application_template`.
- FastAPI endpoints: score submission, leaderboard queries, player profiles.
- Cosmos DB via `sas-cosmosdb` (Repository Pattern).
- Blob Storage via `sas-storage` (game assets if needed).
- Deploy: Container Apps (API) + Static Web Apps or Blob CDN (frontend).
- The frontend swaps `LocalStorageAdapter` for `ApiPersistenceAdapter` — no game code changes
  (Dependency Inversion via the `PersistenceAdapter` interface).

### Persistence adapter interface (enables the swap)

```typescript
interface PersistenceAdapter {
  saveHighScore(score: number): void;
  getHighScore(): number;
}
```

- MVP: `LocalStorageAdapter` implements this using `localStorage`.
- Stretch: `ApiPersistenceAdapter` implements this by calling `POST /api/scores` and `GET /api/leaderboard`.

### What is NOT built in MVP
| Feature | Why deferred | Trigger to add |
|---|---|---|
| FastAPI backend | No server needed for single-player game | When leaderboard is prioritized |
| Cosmos DB | No persistent data beyond localStorage | When leaderboard is prioritized |
| Blob Storage | Game assets are bundled by Vite | When dynamic asset loading is needed |
| Container Apps | No deployment target for MVP | When backend exists |
| Audio/music | Nice-to-have, not core gameplay | Post-MVP polish |
| Touch controls | Desktop-first MVP | Post-MVP mobile support |

## Alternatives Considered

### Alternative 1: Include backend from day one
- **Description:** Scaffold both `src/TetrisWeb/` and `src/TetrisAPI/` now, even though leaderboard is stretch.
- **Pros:** Infrastructure is ready when stretch goals start. Team can work on frontend and backend in parallel.
- **Cons:** Adds complexity, Azure costs, and maintenance burden before it's needed. Violates YAGNI. Delays MVP delivery.
- **Rejected because:** The game is fully functional without a backend. Building unused infrastructure adds risk with no user value.

### Alternative 2: Use a BaaS (Firebase, Supabase) instead of FastAPI + Cosmos DB
- **Description:** Use a Backend-as-a-Service for leaderboard instead of building a custom API.
- **Pros:** Faster to integrate, real-time features built-in.
- **Cons:** Not in the SDLC reference catalog. Violates "do not introduce new frameworks without being explicitly requested." Locks into a non-Azure ecosystem.
- **Rejected because:** The team's standard is FastAPI + `sas-cosmosdb`. When the backend is needed, it should follow the established pattern.

## Testing Strategy

- **MVP:** No backend tests needed. Persistence adapter unit-tested with mocked localStorage.
- **Stretch:** When backend is added:
  - **Unit:** pytest with mocked Cosmos DB repositories.
  - **Integration:** HTTP-level FastAPI tests (TestClient).
  - **E2E:** Frontend-to-API flow via Playwright (optional).

## RAI / Risk Considerations
- MVP collects no user data — no privacy or RAI concerns.
- When the backend is added and player profiles are introduced, a data privacy review is required
  (what data is stored, retention period, user deletion rights).

## SDLC Impact by Phase

| Phase | Impact |
|---|---|
| 1-2 (Requirements & Design) | This ADR documents the deferral decision. |
| 3 (Scaffolding) | Only `src/TetrisWeb/` is scaffolded now. `src/TetrisAPI/` deferred. |
| 4 (Implementation) | Build `PersistenceAdapter` interface + `LocalStorageAdapter`. No API code. |
| 5 (Documentation) | Update README to note MVP is client-only. |

## Open Questions
- OQ-1: When stretch goals begin, should the leaderboard use server-side score validation
  (to prevent cheating), or trust client-submitted scores? This affects API design.

## References
- [copilot-instructions.md](/.github/copilot-instructions.md) — MVP vs stretch scope.
- [Reference Catalog](/.github/reference-catalog.md) — `sas-cosmosdb`, `sas-storage` patterns.
- [python_api_application_template](https://github.com/mcaps-microsoft/python_api_application_template) — backend scaffold when needed.
