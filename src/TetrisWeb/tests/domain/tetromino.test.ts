// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the tetromino module.
 * Verifies shape definitions, getShapeCells(), and getAbsoluteCells().
 */

import { describe, expect, it } from "vitest";
import {
  getAbsoluteCells,
  getShapeCells,
  SHAPES,
} from "../../src/domain/tetromino.ts";
import type { RotationState, TetrominoType } from "../../src/domain/types.ts";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];
const ALL_ROTATIONS: RotationState[] = [0, 1, 2, 3];

describe("SHAPES", () => {
  it("should define shapes for all 7 tetromino types", () => {
    // Arrange & Act & Assert
    for (const type of ALL_TYPES) {
      expect(SHAPES[type]).toBeDefined();
    }
  });

  it("should have 4 rotation states for each type", () => {
    // Arrange & Act & Assert
    for (const type of ALL_TYPES) {
      expect(SHAPES[type]).toHaveLength(4);
    }
  });

  it("should have exactly 4 filled cells per shape for all piece types", () => {
    for (const type of ALL_TYPES) {
      for (const rotation of ALL_ROTATIONS) {
        // Arrange
        const matrix = SHAPES[type][rotation];

        // Act
        let filledCount = 0;
        for (const row of matrix) {
          for (const cell of row) {
            if (cell === 1) filledCount++;
          }
        }

        // Assert
        expect(filledCount).toBe(4);
      }
    }
  });

  it("should use 4×4 matrices for the I piece", () => {
    for (const rotation of ALL_ROTATIONS) {
      // Arrange & Act
      const matrix = SHAPES.I[rotation];

      // Assert
      expect(matrix).toHaveLength(4);
      for (const row of matrix) {
        expect(row).toHaveLength(4);
      }
    }
  });

  it("should use 2×2 matrices for the O piece", () => {
    for (const rotation of ALL_ROTATIONS) {
      // Arrange & Act
      const matrix = SHAPES.O[rotation];

      // Assert
      expect(matrix).toHaveLength(2);
      for (const row of matrix) {
        expect(row).toHaveLength(2);
      }
    }
  });

  it("should use 3×3 matrices for T, S, Z, J, L pieces", () => {
    const threeByThree: TetrominoType[] = ["T", "S", "Z", "J", "L"];
    for (const type of threeByThree) {
      for (const rotation of ALL_ROTATIONS) {
        // Arrange & Act
        const matrix = SHAPES[type][rotation];

        // Assert
        expect(matrix).toHaveLength(3);
        for (const row of matrix) {
          expect(row).toHaveLength(3);
        }
      }
    }
  });

  it("should have identical O piece for all rotation states", () => {
    // Arrange
    const spawn = SHAPES.O[0];

    // Act & Assert
    for (const rotation of ALL_ROTATIONS) {
      expect(SHAPES.O[rotation]).toEqual(spawn);
    }
  });
});

describe("getShapeCells", () => {
  it("should return 4 cells for every piece type and rotation", () => {
    for (const type of ALL_TYPES) {
      for (const rotation of ALL_ROTATIONS) {
        // Act
        const cells = getShapeCells(type, rotation);

        // Assert
        expect(cells).toHaveLength(4);
      }
    }
  });

  it("should return correct cells for I piece in spawn rotation", () => {
    // Arrange — I piece spawn: row 1, cols 0-3
    // [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]]

    // Act
    const cells = getShapeCells("I", 0);

    // Assert
    expect(cells).toEqual([
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
    ]);
  });

  it("should return correct cells for T piece in spawn rotation", () => {
    // Arrange — T piece spawn:
    // [[0,1,0], [1,1,1], [0,0,0]]

    // Act
    const cells = getShapeCells("T", 0);

    // Assert
    expect(cells).toEqual([
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
    ]);
  });

  it("should return correct cells for O piece", () => {
    // Arrange — O piece: [[1,1], [1,1]]

    // Act
    const cells = getShapeCells("O", 0);

    // Assert
    expect(cells).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ]);
  });

  it("should return different cells for different rotation states", () => {
    // Arrange & Act
    const spawn = getShapeCells("T", 0);
    const rotatedCW = getShapeCells("T", 1);

    // Assert
    expect(spawn).not.toEqual(rotatedCW);
  });
});

describe("getAbsoluteCells", () => {
  it("should offset cells by the given position", () => {
    // Arrange
    const position = { row: 5, col: 3 };

    // Act
    const cells = getAbsoluteCells("O", 0, position);

    // Assert
    expect(cells).toEqual([
      { row: 5, col: 3 },
      { row: 5, col: 4 },
      { row: 6, col: 3 },
      { row: 6, col: 4 },
    ]);
  });

  it("should return correct absolute positions for I piece at origin", () => {
    // Arrange
    const position = { row: 0, col: 0 };

    // Act
    const cells = getAbsoluteCells("I", 0, position);

    // Assert — I spawn: row 1, cols 0-3
    expect(cells).toEqual([
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
    ]);
  });

  it("should handle negative position offsets", () => {
    // Arrange
    const position = { row: -1, col: -1 };

    // Act
    const cells = getAbsoluteCells("O", 0, position);

    // Assert
    expect(cells).toEqual([
      { row: -1, col: -1 },
      { row: -1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 0 },
    ]);
  });

  it("should return 4 cells for any piece and position", () => {
    // Arrange
    const position = { row: 10, col: 4 };

    // Act & Assert
    for (const type of ALL_TYPES) {
      for (const rotation of ALL_ROTATIONS) {
        const cells = getAbsoluteCells(type, rotation, position);
        expect(cells).toHaveLength(4);
      }
    }
  });
});
