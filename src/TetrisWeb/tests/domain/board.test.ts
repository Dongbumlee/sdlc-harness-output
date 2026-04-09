// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the board module.
 */

import { describe, expect, it } from "vitest";
import {
  clearLines,
  createEmptyBoard,
  getDropRow,
  isValidPosition,
  lockPiece,
} from "../../src/domain/board.ts";
import { BOARD_COLS, BOARD_ROWS } from "../../src/domain/types.ts";
import type { ActivePiece } from "../../src/domain/types.ts";

describe("createEmptyBoard", () => {
  it("should create a board with correct dimensions", () => {
    // Arrange & Act
    const board = createEmptyBoard();

    // Assert
    expect(board).toHaveLength(BOARD_ROWS);
    expect(board[0]).toHaveLength(BOARD_COLS);
  });

  it("should have all null cells", () => {
    // Arrange & Act
    const board = createEmptyBoard();

    // Assert
    for (const row of board) {
      for (const cell of row) {
        expect(cell).toBeNull();
      }
    }
  });
});

describe("isValidPosition", () => {
  it("should return true for a piece in valid position on empty board", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "T",
      position: { row: 0, col: 3 },
      rotation: 0,
    };

    // Act
    const result = isValidPosition(board, piece);

    // Assert
    expect(result).toBe(true);
  });

  it("should return false when piece is out of bounds left", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "T",
      position: { row: 0, col: -2 },
      rotation: 0,
    };

    // Act
    const result = isValidPosition(board, piece);

    // Assert
    expect(result).toBe(false);
  });

  it("should return false when piece is out of bounds right", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "T",
      position: { row: 0, col: BOARD_COLS },
      rotation: 0,
    };

    // Act
    const result = isValidPosition(board, piece);

    // Assert
    expect(result).toBe(false);
  });

  it("should return false when piece overlaps a filled cell", () => {
    // Arrange
    const board = createEmptyBoard();
    board[1][4] = "I";
    const piece: ActivePiece = {
      type: "T",
      position: { row: 0, col: 3 },
      rotation: 0,
    };

    // Act
    const result = isValidPosition(board, piece);

    // Assert
    expect(result).toBe(false);
  });
});

describe("lockPiece", () => {
  it("should fill board cells with the piece type", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "O",
      position: { row: 18, col: 4 },
      rotation: 0,
    };

    // Act
    const result = lockPiece(board, piece);

    // Assert
    expect(result[18][4]).toBe("O");
    expect(result[18][5]).toBe("O");
    expect(result[19][4]).toBe("O");
    expect(result[19][5]).toBe("O");
  });

  it("should not modify the original board", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "O",
      position: { row: 18, col: 4 },
      rotation: 0,
    };

    // Act
    lockPiece(board, piece);

    // Assert
    expect(board[18][4]).toBeNull();
  });
});

describe("clearLines", () => {
  it("should clear completed rows and return correct count", () => {
    // Arrange
    const board = createEmptyBoard();
    for (let col = 0; col < BOARD_COLS; col++) {
      board[19][col] = "I";
    }

    // Act
    const result = clearLines(board);

    // Assert
    expect(result.linesCleared).toBe(1);
    expect(result.clearType).toBe("single");
    expect(result.board[19].every((cell) => cell === null)).toBe(true);
  });

  it("should return zero when no lines are complete", () => {
    // Arrange
    const board = createEmptyBoard();
    board[19][0] = "T";

    // Act
    const result = clearLines(board);

    // Assert
    expect(result.linesCleared).toBe(0);
    expect(result.clearType).toBeNull();
  });

  it("should classify four cleared lines as tetris", () => {
    // Arrange
    const board = createEmptyBoard();
    for (let row = 16; row < 20; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        board[row][col] = "I";
      }
    }

    // Act
    const result = clearLines(board);

    // Assert
    expect(result.linesCleared).toBe(4);
    expect(result.clearType).toBe("tetris");
  });
});

describe("getDropRow", () => {
  it("should return the bottom row for an empty board", () => {
    // Arrange
    const board = createEmptyBoard();
    const piece: ActivePiece = {
      type: "O",
      position: { row: 0, col: 4 },
      rotation: 0,
    };

    // Act
    const dropRow = getDropRow(board, piece);

    // Assert
    expect(dropRow).toBe(18);
  });

  it("should stop above filled cells", () => {
    // Arrange
    const board = createEmptyBoard();
    for (let col = 0; col < BOARD_COLS; col++) {
      board[19][col] = "I";
    }
    const piece: ActivePiece = {
      type: "O",
      position: { row: 0, col: 4 },
      rotation: 0,
    };

    // Act
    const dropRow = getDropRow(board, piece);

    // Assert
    expect(dropRow).toBe(17);
  });
});
