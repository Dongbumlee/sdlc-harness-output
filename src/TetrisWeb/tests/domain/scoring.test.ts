// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the scoring module.
 */

import { describe, expect, it } from "vitest";
import {
  calculateHardDropScore,
  calculateLineClearScore,
  calculateSoftDropScore,
} from "../../src/domain/scoring.ts";

describe("calculateLineClearScore", () => {
  it("should return 100 × level for a single", () => {
    expect(calculateLineClearScore("single", 1, false)).toBe(100);
    expect(calculateLineClearScore("single", 5, false)).toBe(500);
  });

  it("should return 300 × level for a double", () => {
    expect(calculateLineClearScore("double", 1, false)).toBe(300);
  });

  it("should return 500 × level for a triple", () => {
    expect(calculateLineClearScore("triple", 2, false)).toBe(1000);
  });

  it("should return 800 × level for a tetris", () => {
    expect(calculateLineClearScore("tetris", 1, false)).toBe(800);
  });

  it("should apply back-to-back multiplier for consecutive tetris", () => {
    // 800 × 1 × 1.5 = 1200
    expect(calculateLineClearScore("tetris", 1, true)).toBe(1200);
  });

  it("should not apply back-to-back multiplier for non-tetris clears", () => {
    expect(calculateLineClearScore("single", 1, true)).toBe(100);
  });
});

describe("calculateSoftDropScore", () => {
  it("should return 1 point per cell", () => {
    expect(calculateSoftDropScore(5)).toBe(5);
  });
});

describe("calculateHardDropScore", () => {
  it("should return 2 points per cell", () => {
    expect(calculateHardDropScore(10)).toBe(20);
  });
});
