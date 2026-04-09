// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Scoring rules for the Tetris game.
 * Implements standard NES-style scoring with back-to-back Tetris bonus.
 * @module scoring
 */

import type { LineClearType } from "./types.ts";

/** Base points for each line clear type (multiplied by level). */
const BASE_SCORES: Record<LineClearType, number> = {
  single: 100,
  double: 300,
  triple: 500,
  tetris: 800,
};

/** Points awarded for a soft drop per cell. */
export const SOFT_DROP_POINTS = 1;

/** Points awarded for a hard drop per cell. */
export const HARD_DROP_POINTS = 2;

/** Back-to-back Tetris multiplier. */
const BACK_TO_BACK_MULTIPLIER = 1.5;

/**
 * Calculates the score for a line clear event.
 * @param clearType - The type of line clear.
 * @param level - The current game level (1-based).
 * @param isBackToBack - Whether this is a consecutive Tetris.
 */
export function calculateLineClearScore(
  clearType: LineClearType,
  level: number,
  isBackToBack: boolean,
): number {
  const base = BASE_SCORES[clearType] * level;
  if (isBackToBack && clearType === "tetris") {
    return Math.floor(base * BACK_TO_BACK_MULTIPLIER);
  }
  return base;
}

/**
 * Calculates the score for a soft drop.
 * @param cellsDropped - Number of cells the piece was soft-dropped.
 */
export function calculateSoftDropScore(cellsDropped: number): number {
  return cellsDropped * SOFT_DROP_POINTS;
}

/**
 * Calculates the score for a hard drop.
 * @param cellsDropped - Number of cells the piece was hard-dropped.
 */
export function calculateHardDropScore(cellsDropped: number): number {
  return cellsDropped * HARD_DROP_POINTS;
}
