// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Board grid operations — creation, collision detection, row clearing, and cell locking.
 * @module board
 */

import type { ActivePiece, BoardGrid, Cell, LineClearType } from "./types.ts";
import { BOARD_COLS, BOARD_ROWS } from "./types.ts";
import { getAbsoluteCells } from "./tetromino.ts";

/**
 * Creates an empty board grid filled with null cells.
 */
export function createEmptyBoard(): BoardGrid {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array<Cell>(BOARD_COLS).fill(null),
  );
}

/**
 * Returns true if the given piece position is valid (in-bounds and no collisions).
 */
export function isValidPosition(board: BoardGrid, piece: ActivePiece): boolean {
  const cells = getAbsoluteCells(piece.type, piece.rotation, piece.position);
  return cells.every(
    ({ row, col }) =>
      row >= 0 &&
      row < BOARD_ROWS &&
      col >= 0 &&
      col < BOARD_COLS &&
      board[row][col] === null,
  );
}

/**
 * Locks the active piece into the board, returning a new board with the piece cells filled.
 */
export function lockPiece(board: BoardGrid, piece: ActivePiece): BoardGrid {
  const newBoard = board.map((row) => [...row]);
  const cells = getAbsoluteCells(piece.type, piece.rotation, piece.position);
  for (const { row, col } of cells) {
    if (row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS) {
      newBoard[row][col] = piece.type;
    }
  }
  return newBoard;
}

/** Result of clearing completed rows. */
export interface ClearResult {
  readonly board: BoardGrid;
  readonly linesCleared: number;
  readonly clearType: LineClearType | null;
}

/**
 * Clears all completed rows and returns the new board with empty rows added at top.
 */
export function clearLines(board: BoardGrid): ClearResult {
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = BOARD_ROWS - remaining.length;

  if (linesCleared === 0) {
    return { board, linesCleared: 0, clearType: null };
  }

  const emptyRows = Array.from({ length: linesCleared }, () =>
    Array<Cell>(BOARD_COLS).fill(null),
  );

  const clearTypeMap: Record<number, LineClearType> = {
    1: "single",
    2: "double",
    3: "triple",
    4: "tetris",
  };

  return {
    board: [...emptyRows, ...remaining],
    linesCleared,
    clearType: clearTypeMap[linesCleared] ?? null,
  };
}

/**
 * Returns the lowest valid row for a piece (for ghost piece / hard drop).
 */
export function getDropRow(board: BoardGrid, piece: ActivePiece): number {
  let row = piece.position.row;
  while (
    isValidPosition(board, {
      ...piece,
      position: { row: row + 1, col: piece.position.col },
    })
  ) {
    row++;
  }
  return row;
}
