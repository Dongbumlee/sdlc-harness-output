// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Canvas renderer — draws the game state onto an HTML5 Canvas element.
 * Reads GameState and renders at 60fps via requestAnimationFrame.
 * @module canvas-renderer
 */

import type { ActivePiece, BoardGrid, GameState, TetrominoType } from "../domain/types.ts";
import { BOARD_COLS, BOARD_ROWS, TETROMINO_COLORS } from "../domain/types.ts";
import { getAbsoluteCells } from "../domain/tetromino.ts";

/** Rendering configuration. */
export interface RendererConfig {
  readonly cellSize: number;
  readonly borderWidth: number;
  readonly gridColor: string;
  readonly backgroundColor: string;
  readonly ghostAlpha: number;
}

/** Default rendering configuration. */
export const DEFAULT_RENDERER_CONFIG: RendererConfig = {
  cellSize: 30,
  borderWidth: 1,
  gridColor: "#333333",
  backgroundColor: "#1a1a1a",
  ghostAlpha: 0.3,
};

/**
 * Creates a canvas renderer bound to a canvas element.
 */
export interface CanvasRenderer {
  /** Renders the current game state to the canvas. */
  render(state: GameState): void;
  /** Updates the canvas size based on config. */
  resize(): void;
}

/**
 * Creates and returns a canvas renderer for the game board.
 */
export function createCanvasRenderer(
  canvas: HTMLCanvasElement,
  config: RendererConfig = DEFAULT_RENDERER_CONFIG,
): CanvasRenderer {
  const maybeCtx = canvas.getContext("2d");
  if (!maybeCtx) {
    throw new Error("Canvas 2D context unavailable");
  }
  const ctx = maybeCtx;

  function resize(): void {
    canvas.width = BOARD_COLS * config.cellSize;
    canvas.height = BOARD_ROWS * config.cellSize;
  }

  function drawCell(row: number, col: number, color: string, alpha = 1): void {
    const x = col * config.cellSize;
    const y = row * config.cellSize;
    const size = config.cellSize - config.borderWidth;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x + config.borderWidth, y + config.borderWidth, size, size);

    // Highlight effect
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.fillRect(x + config.borderWidth, y + config.borderWidth, size, 2);
    ctx.fillRect(x + config.borderWidth, y + config.borderWidth, 2, size);

    ctx.globalAlpha = 1;
  }

  function drawBoard(board: BoardGrid): void {
    for (let row = 0; row < BOARD_ROWS; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        const cell = board[row][col];
        if (cell) {
          drawCell(row, col, TETROMINO_COLORS[cell]);
        } else {
          // Empty cell with grid line
          const x = col * config.cellSize;
          const y = row * config.cellSize;
          ctx.fillStyle = config.gridColor;
          ctx.fillRect(x, y, config.cellSize, config.cellSize);
          ctx.fillStyle = config.backgroundColor;
          ctx.fillRect(
            x + config.borderWidth,
            y + config.borderWidth,
            config.cellSize - config.borderWidth,
            config.cellSize - config.borderWidth,
          );
        }
      }
    }
  }

  function drawPiece(piece: ActivePiece, alpha = 1): void {
    const cells = getAbsoluteCells(piece.type, piece.rotation, piece.position);
    const color = TETROMINO_COLORS[piece.type];
    for (const { row, col } of cells) {
      if (row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS) {
        drawCell(row, col, color, alpha);
      }
    }
  }

  function render(state: GameState): void {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBoard(state.board);

    if (state.ghostPiece) {
      drawPiece(state.ghostPiece, config.ghostAlpha);
    }

    if (state.activePiece) {
      drawPiece(state.activePiece);
    }
  }

  resize();

  return { render, resize };
}

/**
 * Draws a tetromino preview onto a small canvas.
 * Used for next-piece preview and hold-piece display.
 */
export function drawPreview(
  canvas: HTMLCanvasElement,
  type: TetrominoType | null,
  cellSize = 20,
): void {
  const maybeCtx = canvas.getContext("2d");
  if (!maybeCtx) {
    throw new Error("Canvas 2D context unavailable");
  }
  const ctx = maybeCtx;
  canvas.width = cellSize * 4;
  canvas.height = cellSize * 4;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!type) return;

  const color = TETROMINO_COLORS[type];
  const cells = getAbsoluteCells(type, 0, { row: 0, col: 0 });

  // Center the preview
  const minCol = Math.min(...cells.map((c) => c.col));
  const maxCol = Math.max(...cells.map((c) => c.col));
  const minRow = Math.min(...cells.map((c) => c.row));
  const maxRow = Math.max(...cells.map((c) => c.row));
  const offsetCol = Math.floor((4 - (maxCol - minCol + 1)) / 2) - minCol;
  const offsetRow = Math.floor((4 - (maxRow - minRow + 1)) / 2) - minRow;

  for (const { row, col } of cells) {
    const x = (col + offsetCol) * cellSize;
    const y = (row + offsetRow) * cellSize;
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.fillRect(x + 1, y + 1, cellSize - 2, 2);
    ctx.fillRect(x + 1, y + 1, 2, cellSize - 2);
  }
}
