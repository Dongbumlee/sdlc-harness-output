// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the wall-kick module.
 * Verifies SRS kick offsets and rotation state transitions.
 */

import { describe, expect, it } from "vitest";
import { getKickOffsets, getNextRotation } from "../../src/domain/wall-kick.ts";
import type { RotationState } from "../../src/domain/types.ts";

describe("getNextRotation", () => {
  it("should rotate clockwise from 0 to 1", () => {
    // Act
    const result = getNextRotation(0, "cw");

    // Assert
    expect(result).toBe(1);
  });

  it("should rotate clockwise from 1 to 2", () => {
    expect(getNextRotation(1, "cw")).toBe(2);
  });

  it("should rotate clockwise from 2 to 3", () => {
    expect(getNextRotation(2, "cw")).toBe(3);
  });

  it("should wrap clockwise from 3 to 0", () => {
    expect(getNextRotation(3, "cw")).toBe(0);
  });

  it("should rotate counter-clockwise from 0 to 3", () => {
    expect(getNextRotation(0, "ccw")).toBe(3);
  });

  it("should rotate counter-clockwise from 3 to 2", () => {
    expect(getNextRotation(3, "ccw")).toBe(2);
  });

  it("should rotate counter-clockwise from 2 to 1", () => {
    expect(getNextRotation(2, "ccw")).toBe(1);
  });

  it("should rotate counter-clockwise from 1 to 0", () => {
    expect(getNextRotation(1, "ccw")).toBe(0);
  });
});

describe("getKickOffsets", () => {
  it("should return 5 offsets for JLSTZ pieces on valid transitions", () => {
    // Arrange
    const transitions: Array<[RotationState, RotationState]> = [
      [0, 1], [1, 0], [1, 2], [2, 1],
      [2, 3], [3, 2], [3, 0], [0, 3],
    ];

    for (const [from, to] of transitions) {
      // Act
      const offsets = getKickOffsets("T", from, to);

      // Assert
      expect(offsets).toHaveLength(5);
    }
  });

  it("should return 5 offsets for I piece on valid transitions", () => {
    // Arrange
    const transitions: Array<[RotationState, RotationState]> = [
      [0, 1], [1, 0], [1, 2], [2, 1],
      [2, 3], [3, 2], [3, 0], [0, 3],
    ];

    for (const [from, to] of transitions) {
      // Act
      const offsets = getKickOffsets("I", from, to);

      // Assert
      expect(offsets).toHaveLength(5);
    }
  });

  it("should have (0,0) as the first kick offset for JLSTZ 0>1", () => {
    // Act
    const offsets = getKickOffsets("T", 0, 1);

    // Assert
    expect(offsets[0]).toEqual({ row: 0, col: 0 });
  });

  it("should have (0,0) as the first kick offset for I piece 0>1", () => {
    // Act
    const offsets = getKickOffsets("I", 0, 1);

    // Assert
    expect(offsets[0]).toEqual({ row: 0, col: 0 });
  });

  it("should return different offsets for I piece vs JLSTZ pieces", () => {
    // Act
    const iOffsets = getKickOffsets("I", 0, 1);
    const tOffsets = getKickOffsets("T", 0, 1);

    // Assert — beyond the first (0,0) offset, they diverge
    expect(iOffsets).not.toEqual(tOffsets);
  });

  it("should use JLSTZ table for J, L, S, Z pieces", () => {
    // Act & Assert — all JLSTZ pieces should produce same offsets
    const jOffsets = getKickOffsets("J", 0, 1);
    const lOffsets = getKickOffsets("L", 0, 1);
    const sOffsets = getKickOffsets("S", 0, 1);
    const zOffsets = getKickOffsets("Z", 0, 1);

    expect(jOffsets).toEqual(lOffsets);
    expect(lOffsets).toEqual(sOffsets);
    expect(sOffsets).toEqual(zOffsets);
  });

  it("should return a default offset for invalid transitions", () => {
    // Act — 0>2 is not a standard SRS transition
    const offsets = getKickOffsets("T", 0, 2);

    // Assert
    expect(offsets).toEqual([{ row: 0, col: 0 }]);
  });

  it("should return correct JLSTZ offsets for 0>1 transition", () => {
    // Arrange — SRS JLSTZ 0>1: (0,0), (-1,0), (-1,1), (0,-2), (-1,-2)
    // Raw kick data: [col, row] → converted to { row: -row, col }

    // Act
    const offsets = getKickOffsets("T", 0, 1);

    // Assert
    expect(offsets).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: -1 },
      { row: -1, col: -1 },
      { row: 2, col: 0 },
      { row: 2, col: -1 },
    ]);
  });

  it("should return correct I piece offsets for 0>1 transition", () => {
    // Arrange — SRS I 0>1: (0,0), (-2,0), (1,0), (-2,-1), (1,2)
    // Raw kick data: [col, row] → converted to { row: -row, col }

    // Act
    const offsets = getKickOffsets("I", 0, 1);

    // Assert
    expect(offsets).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: -2 },
      { row: 0, col: 1 },
      { row: 1, col: -2 },
      { row: -2, col: 1 },
    ]);
  });
});
