// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the gravity module.
 * Verifies level speeds, calculateLevel(), and lock delay constants.
 */

import { describe, expect, it } from "vitest";
import {
  calculateLevel,
  getTickInterval,
  LINES_PER_LEVEL,
  LOCK_DELAY_MS,
  MAX_LOCK_RESETS,
} from "../../src/domain/gravity.ts";

describe("constants", () => {
  it("should define lock delay as 500ms (FR-08)", () => {
    expect(LOCK_DELAY_MS).toBe(500);
  });

  it("should define max lock resets as 15 (FR-08)", () => {
    expect(MAX_LOCK_RESETS).toBe(15);
  });

  it("should define 10 lines per level (FR-07)", () => {
    expect(LINES_PER_LEVEL).toBe(10);
  });
});

describe("getTickInterval", () => {
  it("should return 800ms for level 1", () => {
    expect(getTickInterval(1)).toBe(800);
  });

  it("should return 100ms for level 10", () => {
    expect(getTickInterval(10)).toBe(100);
  });

  it("should return 33ms for level 20", () => {
    expect(getTickInterval(20)).toBe(33);
  });

  it("should decrease speed as level increases", () => {
    // Arrange & Act
    const speeds = [];
    for (let level = 1; level <= 20; level++) {
      speeds.push(getTickInterval(level));
    }

    // Assert — each speed should be <= the previous one
    for (let i = 1; i < speeds.length; i++) {
      expect(speeds[i]).toBeLessThanOrEqual(speeds[i - 1]);
    }
  });

  it("should cap at fastest speed for levels beyond 20", () => {
    // Arrange
    const maxLevelSpeed = getTickInterval(20);

    // Act & Assert
    expect(getTickInterval(21)).toBe(maxLevelSpeed);
    expect(getTickInterval(100)).toBe(maxLevelSpeed);
  });

  it("should handle level 0 or negative by returning level 1 speed", () => {
    expect(getTickInterval(0)).toBe(800);
    expect(getTickInterval(-1)).toBe(800);
  });
});

describe("calculateLevel", () => {
  it("should return level 1 for 0 lines cleared", () => {
    expect(calculateLevel(0)).toBe(1);
  });

  it("should return level 1 for 9 lines cleared", () => {
    expect(calculateLevel(9)).toBe(1);
  });

  it("should return level 2 for 10 lines cleared (FR-07)", () => {
    expect(calculateLevel(10)).toBe(2);
  });

  it("should return level 2 for 19 lines cleared", () => {
    expect(calculateLevel(19)).toBe(2);
  });

  it("should return level 3 for 20 lines cleared", () => {
    expect(calculateLevel(20)).toBe(3);
  });

  it("should return level 11 for 100 lines cleared", () => {
    expect(calculateLevel(100)).toBe(11);
  });
});
