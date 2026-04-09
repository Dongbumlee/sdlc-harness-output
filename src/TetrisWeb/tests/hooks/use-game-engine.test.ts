// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the useGameEngine hook.
 * @module use-game-engine.test
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useGameEngine } from "../../src/hooks/use-game-engine.ts";

describe("useGameEngine", () => {
  let rafId = 1;

  beforeEach(() => {
    rafId = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((_cb) => {
      return rafId++;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {
      // no-op
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should have initial phase of idle", () => {
    // Arrange & Act
    const { result } = renderHook(() => useGameEngine());

    // Assert
    expect(result.current.gameState.phase).toBe("idle");
  });

  it("should change phase to playing after dispatch start", () => {
    // Arrange
    const { result } = renderHook(() => useGameEngine());

    // Act
    act(() => {
      result.current.dispatch("start");
    });

    // Assert
    expect(result.current.gameState.phase).toBe("playing");
  });

  it("should cancel requestAnimationFrame on cleanup", () => {
    // Arrange
    const cancelSpy = vi.mocked(window.cancelAnimationFrame);
    const { unmount } = renderHook(() => useGameEngine());

    // Act
    unmount();

    // Assert
    expect(cancelSpy).toHaveBeenCalled();
  });

  it("should start the game loop with requestAnimationFrame", () => {
    // Arrange
    const rafSpy = vi.mocked(window.requestAnimationFrame);

    // Act
    renderHook(() => useGameEngine());

    // Assert
    expect(rafSpy).toHaveBeenCalled();
  });

  it("should provide an engineRef pointing to a valid engine", () => {
    // Arrange & Act
    const { result } = renderHook(() => useGameEngine());

    // Assert
    expect(result.current.engineRef.current).toBeDefined();
    expect(result.current.engineRef.current.getState).toBeDefined();
  });
});
