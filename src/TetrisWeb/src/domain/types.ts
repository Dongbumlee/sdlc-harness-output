// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Core type definitions for the Tetris game engine.
 * All domain types are framework-agnostic — no React or rendering dependencies.
 * @module types
 */

/** Row index (0 = top, 19 = bottom). */
export type Row = number;

/** Column index (0 = left, 9 = right). */
export type Col = number;

/** A position on the board grid. */
export interface Position {
  readonly row: Row;
  readonly col: Col;
}

/** Standard board dimensions. */
export const BOARD_ROWS = 20;
export const BOARD_COLS = 10;

/** The seven standard Tetris piece types. */
export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

/** Rotation state index (0 = spawn, 1 = CW, 2 = 180, 3 = CCW). */
export type RotationState = 0 | 1 | 2 | 3;

/** Color mapping for each tetromino type. */
export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: "#00f0f0",
  O: "#f0f000",
  T: "#a000f0",
  S: "#00f000",
  Z: "#f00000",
  J: "#0000f0",
  L: "#f0a000",
};

/** A tetromino's shape defined as relative cell offsets from a pivot. */
export type ShapeMatrix = ReadonlyArray<ReadonlyArray<0 | 1>>;

/** An active piece on the board with position and rotation. */
export interface ActivePiece {
  readonly type: TetrominoType;
  readonly position: Position;
  readonly rotation: RotationState;
}

/** A single cell on the board — null if empty, or the tetromino type that filled it. */
export type Cell = TetrominoType | null;

/** The board grid as a 2D array of cells. */
export type BoardGrid = Cell[][];

/** Game phase state machine. */
export type GamePhase = "idle" | "playing" | "paused" | "gameover";

/** Actions the player can perform. */
export type GameAction =
  | "moveLeft"
  | "moveRight"
  | "softDrop"
  | "hardDrop"
  | "rotateCW"
  | "rotateCCW"
  | "hold"
  | "pause"
  | "resume"
  | "start"
  | "restart";

/** Scoring event types for point calculation. */
export type LineClearType = "single" | "double" | "triple" | "tetris";

/** Complete game state snapshot — everything needed to render a frame. */
export interface GameState {
  readonly board: BoardGrid;
  readonly activePiece: ActivePiece | null;
  readonly ghostPiece: ActivePiece | null;
  readonly nextPieces: ReadonlyArray<TetrominoType>;
  readonly holdPiece: TetrominoType | null;
  readonly canHold: boolean;
  readonly score: number;
  readonly level: number;
  readonly linesCleared: number;
  readonly phase: GamePhase;
  readonly lastLineClear: LineClearType | null;
}
