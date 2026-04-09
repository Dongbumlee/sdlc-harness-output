// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Game engine — orchestrates all domain modules into a playable Tetris game.
 * Processes actions, manages gravity ticks, and produces GameState snapshots.
 * @module game-engine
 */

import type {
  ActivePiece,
  GameAction,
  GamePhase,
  GameState,
  LineClearType,
  TetrominoType,
} from "./types.ts";
import { BOARD_COLS } from "./types.ts";
import {
  clearLines,
  createEmptyBoard,
  getDropRow,
  isValidPosition,
  lockPiece,
} from "./board.ts";
import { SHAPES } from "./tetromino.ts";
import { getKickOffsets, getNextRotation } from "./wall-kick.ts";
import { type BagRandomizer, createBagRandomizer } from "./bag-randomizer.ts";
import {
  calculateHardDropScore,
  calculateLineClearScore,
  calculateSoftDropScore,
} from "./scoring.ts";
import {
  calculateLevel,
  getTickInterval,
  LOCK_DELAY_MS,
  MAX_LOCK_RESETS,
} from "./gravity.ts";

/** Number of next pieces to show in preview. */
const NEXT_PREVIEW_COUNT = 3;

/** Internal mutable engine state. */
interface EngineState {
  board: GameState["board"];
  activePiece: ActivePiece | null;
  holdPiece: TetrominoType | null;
  canHold: boolean;
  score: number;
  linesCleared: number;
  level: number;
  phase: GamePhase;
  lastLineClear: LineClearType | null;
  lastClearWasTetris: boolean;
  lockResets: number;
  lockTimer: number | null;
  gravityTimer: number | null;
  bag: BagRandomizer;
}

/** Callback invoked whenever game state changes. */
export type GameStateListener = (state: GameState) => void;

/** Game engine public interface. */
export interface GameEngine {
  /** Dispatches a player action to the engine. */
  dispatch(action: GameAction): void;
  /** Advances the game by the given delta time (ms). Called from the game loop. */
  tick(deltaMs: number): void;
  /** Returns the current game state snapshot. */
  getState(): GameState;
  /** Registers a listener for state changes. */
  subscribe(listener: GameStateListener): () => void;
}

/**
 * Creates a new game engine instance.
 */
export function createGameEngine(): GameEngine {
  const listeners = new Set<GameStateListener>();

  const state: EngineState = {
    board: createEmptyBoard(),
    activePiece: null,
    holdPiece: null,
    canHold: true,
    score: 0,
    linesCleared: 0,
    level: 1,
    phase: "idle",
    lastLineClear: null,
    lastClearWasTetris: false,
    lockResets: 0,
    lockTimer: null,
    gravityTimer: null,
    bag: createBagRandomizer(),
  };

  function notify(): void {
    const snapshot = getState();
    listeners.forEach((fn) => fn(snapshot));
  }

  function getGhostPiece(): ActivePiece | null {
    if (!state.activePiece) return null;
    const ghostRow = getDropRow(state.board, state.activePiece);
    if (ghostRow === state.activePiece.position.row) return null;
    return {
      ...state.activePiece,
      position: { row: ghostRow, col: state.activePiece.position.col },
    };
  }

  function getState(): GameState {
    return {
      board: state.board,
      activePiece: state.activePiece,
      ghostPiece: getGhostPiece(),
      nextPieces: state.bag.peek(NEXT_PREVIEW_COUNT),
      holdPiece: state.holdPiece,
      canHold: state.canHold,
      score: state.score,
      level: state.level,
      linesCleared: state.linesCleared,
      phase: state.phase,
      lastLineClear: state.lastLineClear,
    };
  }

  function spawnPiece(type?: TetrominoType): void {
    const pieceType = type ?? state.bag.next();
    const shape = SHAPES[pieceType][0];
    const spawnCol = Math.floor((BOARD_COLS - shape[0].length) / 2);

    const newPiece: ActivePiece = {
      type: pieceType,
      position: { row: 0, col: spawnCol },
      rotation: 0,
    };

    if (!isValidPosition(state.board, newPiece)) {
      state.phase = "gameover";
      state.activePiece = null;
      return;
    }

    state.activePiece = newPiece;
    state.lockResets = 0;
    state.lockTimer = null;
    state.gravityTimer = 0;
    state.canHold = true;
  }

  function lockAndClear(): void {
    if (!state.activePiece) return;

    state.board = lockPiece(state.board, state.activePiece);
    const result = clearLines(state.board);
    state.board = result.board;

    if (result.linesCleared > 0) {
      const isBackToBack =
        state.lastClearWasTetris && result.clearType === "tetris";
      state.score += calculateLineClearScore(
        result.clearType!,
        state.level,
        isBackToBack,
      );
      state.linesCleared += result.linesCleared;
      state.level = calculateLevel(state.linesCleared);
      state.lastLineClear = result.clearType;
      state.lastClearWasTetris = result.clearType === "tetris";
    } else {
      state.lastLineClear = null;
      state.lastClearWasTetris = false;
    }

    state.activePiece = null;
    state.lockTimer = null;
    spawnPiece();
  }

  function tryMove(rowDelta: number, colDelta: number): boolean {
    if (!state.activePiece) return false;

    const moved: ActivePiece = {
      ...state.activePiece,
      position: {
        row: state.activePiece.position.row + rowDelta,
        col: state.activePiece.position.col + colDelta,
      },
    };

    if (isValidPosition(state.board, moved)) {
      state.activePiece = moved;
      resetLockIfOnGround();
      return true;
    }
    return false;
  }

  function tryRotate(direction: "cw" | "ccw"): boolean {
    if (!state.activePiece) return false;
    if (state.activePiece.type === "O") return false;

    const fromRotation = state.activePiece.rotation;
    const toRotation = getNextRotation(fromRotation, direction);
    const offsets = getKickOffsets(
      state.activePiece.type,
      fromRotation,
      toRotation,
    );

    for (const offset of offsets) {
      const rotated: ActivePiece = {
        ...state.activePiece,
        rotation: toRotation,
        position: {
          row: state.activePiece.position.row + offset.row,
          col: state.activePiece.position.col + offset.col,
        },
      };

      if (isValidPosition(state.board, rotated)) {
        state.activePiece = rotated;
        resetLockIfOnGround();
        return true;
      }
    }
    return false;
  }

  function isOnGround(): boolean {
    if (!state.activePiece) return false;
    return !isValidPosition(state.board, {
      ...state.activePiece,
      position: {
        row: state.activePiece.position.row + 1,
        col: state.activePiece.position.col,
      },
    });
  }

  function resetLockIfOnGround(): void {
    if (isOnGround() && state.lockResets < MAX_LOCK_RESETS) {
      state.lockTimer = LOCK_DELAY_MS;
      state.lockResets++;
    } else if (!isOnGround()) {
      state.lockTimer = null;
    }
  }

  function holdPiece(): void {
    if (!state.activePiece || !state.canHold) return;

    const currentType = state.activePiece.type;
    if (state.holdPiece) {
      spawnPiece(state.holdPiece);
    } else {
      spawnPiece();
    }
    state.holdPiece = currentType;
    state.canHold = false;
  }

  function dispatch(action: GameAction): void {
    switch (action) {
      case "start":
        if (state.phase === "idle" || state.phase === "gameover") {
          state.board = createEmptyBoard();
          state.score = 0;
          state.linesCleared = 0;
          state.level = 1;
          state.holdPiece = null;
          state.lastLineClear = null;
          state.lastClearWasTetris = false;
          state.bag = createBagRandomizer();
          state.phase = "playing";
          spawnPiece();
        }
        break;

      case "restart":
        state.phase = "idle";
        dispatch("start");
        break;

      case "pause":
        if (state.phase === "playing") {
          state.phase = "paused";
        }
        break;

      case "resume":
        if (state.phase === "paused") {
          state.phase = "playing";
        }
        break;

      case "moveLeft":
        if (state.phase === "playing") tryMove(0, -1);
        break;

      case "moveRight":
        if (state.phase === "playing") tryMove(0, 1);
        break;

      case "softDrop":
        if (state.phase === "playing" && state.activePiece) {
          if (tryMove(1, 0)) {
            state.score += calculateSoftDropScore(1);
            state.gravityTimer = 0;
          }
        }
        break;

      case "hardDrop":
        if (state.phase === "playing" && state.activePiece) {
          const dropRow = getDropRow(state.board, state.activePiece);
          const distance = dropRow - state.activePiece.position.row;
          state.activePiece = {
            ...state.activePiece,
            position: { row: dropRow, col: state.activePiece.position.col },
          };
          state.score += calculateHardDropScore(distance);
          lockAndClear();
        }
        break;

      case "rotateCW":
        if (state.phase === "playing") tryRotate("cw");
        break;

      case "rotateCCW":
        if (state.phase === "playing") tryRotate("ccw");
        break;

      case "hold":
        if (state.phase === "playing") holdPiece();
        break;
    }

    notify();
  }

  function tick(deltaMs: number): void {
    if (state.phase !== "playing" || !state.activePiece) return;

    // Lock delay countdown
    if (state.lockTimer !== null) {
      state.lockTimer -= deltaMs;
      if (state.lockTimer <= 0) {
        lockAndClear();
        notify();
        return;
      }
    }

    // Gravity tick
    if (state.gravityTimer !== null) {
      state.gravityTimer += deltaMs;
      const interval = getTickInterval(state.level);
      if (state.gravityTimer >= interval) {
        state.gravityTimer = 0;
        if (!tryMove(1, 0)) {
          // Piece is on the ground — start lock timer if not already running
          if (state.lockTimer === null) {
            state.lockTimer = LOCK_DELAY_MS;
          }
        }
        notify();
      }
    }
  }

  function subscribe(listener: GameStateListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { dispatch, tick, getState, subscribe };
}
