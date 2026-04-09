// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the GamePage component.
 * @module GamePage.test
 */

import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { GameState } from "../../src/domain/types.ts";
import type { UseGameEngineResult } from "../../src/hooks/use-game-engine.ts";

// Mock the useGameEngine hook
const mockDispatch = vi.fn();
let mockGameState: GameState;

vi.mock("../../src/hooks/use-game-engine.ts", () => ({
  useGameEngine: (): UseGameEngineResult => ({
    gameState: mockGameState,
    dispatch: mockDispatch,
    engineRef: { current: null } as unknown as React.RefObject<never>,
  }),
}));

// Mock keyboard controller to avoid side effects
vi.mock("../../src/input/keyboard-controller.ts", () => ({
  createKeyboardController: () => ({
    attach: vi.fn(),
    detach: vi.fn(),
    setBindings: vi.fn(),
  }),
}));

// Mock canvas-related components that use HTMLCanvasElement
vi.mock("../../src/components/GameCanvas.tsx", () => ({
  default: () => <div data-testid="game-canvas">Canvas</div>,
}));
vi.mock("../../src/components/NextPreview.tsx", () => ({
  default: () => <div data-testid="next-preview">Next</div>,
}));
vi.mock("../../src/components/HoldPiece.tsx", () => ({
  default: () => <div data-testid="hold-piece">Hold</div>,
}));

// Import after mocks are established
const { default: GamePage } = await import(
  "../../src/components/GamePage.tsx"
);

function createBaseState(overrides: Partial<GameState> = {}): GameState {
  return {
    board: Array.from({ length: 20 }, () => Array.from({ length: 10 }, () => null)),
    activePiece: null,
    ghostPiece: null,
    nextPieces: ["T", "I", "O"],
    holdPiece: null,
    canHold: true,
    score: 0,
    level: 1,
    linesCleared: 0,
    phase: "idle",
    lastLineClear: null,
    ...overrides,
  };
}

describe("GamePage", () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    mockGameState = createBaseState();
  });

  it("should show Start Game overlay when phase is idle", () => {
    // Arrange
    mockGameState = createBaseState({ phase: "idle" });

    // Act
    render(<GamePage />);

    // Assert
    expect(screen.getByText("Tetris")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start game" })).toBeInTheDocument();
  });

  it("should show Paused overlay when phase is paused", () => {
    // Arrange
    mockGameState = createBaseState({ phase: "paused" });

    // Act
    render(<GamePage />);

    // Assert
    expect(screen.getByText("Paused")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resume game" })).toBeInTheDocument();
  });

  it("should show Game Over overlay with final score when phase is gameover", () => {
    // Arrange
    mockGameState = createBaseState({ phase: "gameover", score: 12500 });

    // Act
    render(<GamePage />);

    // Assert
    expect(screen.getByText("Game Over")).toBeInTheDocument();
    expect(screen.getByText(`Score: ${(12500).toLocaleString()}`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Restart game" })).toBeInTheDocument();
  });

  it("should not show overlays when phase is playing", () => {
    // Arrange
    mockGameState = createBaseState({ phase: "playing" });

    // Act
    render(<GamePage />);

    // Assert
    expect(screen.queryByText("Tetris")).not.toBeInTheDocument();
    expect(screen.queryByText("Paused")).not.toBeInTheDocument();
    expect(screen.queryByText("Game Over")).not.toBeInTheDocument();
  });

  it("should have an aria-live region for game announcements", () => {
    // Arrange
    mockGameState = createBaseState({ phase: "gameover", score: 999 });

    // Act
    render(<GamePage />);

    // Assert
    const liveRegion = screen.getByRole("status");
    expect(liveRegion).toHaveAttribute("aria-live", "polite");
    expect(liveRegion).toHaveTextContent("Game over. Final score: 999");
  });
});
