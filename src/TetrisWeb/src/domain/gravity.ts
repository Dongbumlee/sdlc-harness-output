// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Gravity and level progression rules.
 * Determines tick interval (drop speed) per level and lock delay parameters.
 * @module gravity
 */

/** Lock delay duration in milliseconds. */
export const LOCK_DELAY_MS = 500;

/** Maximum lock delay resets allowed per piece. */
export const MAX_LOCK_RESETS = 15;

/** Lines required to advance to the next level. */
export const LINES_PER_LEVEL = 10;

/**
 * Gravity speeds per level in milliseconds per cell drop.
 * Based on the NES Tetris speed curve, capped at level 20.
 */
const LEVEL_SPEEDS: ReadonlyArray<number> = [
  800, // Level 1
  717, // Level 2
  633, // Level 3
  550, // Level 4
  467, // Level 5
  383, // Level 6
  300, // Level 7
  217, // Level 8
  133, // Level 9
  100, // Level 10
  83,  // Level 11
  83,  // Level 12
  83,  // Level 13
  67,  // Level 14
  67,  // Level 15
  67,  // Level 16
  50,  // Level 17
  50,  // Level 18
  50,  // Level 19
  33,  // Level 20
];

/**
 * Returns the gravity tick interval in milliseconds for the given level.
 * Levels beyond the table use the fastest speed.
 */
export function getTickInterval(level: number): number {
  const index = Math.min(Math.max(level - 1, 0), LEVEL_SPEEDS.length - 1);
  return LEVEL_SPEEDS[index];
}

/**
 * Calculates the level from total lines cleared.
 */
export function calculateLevel(linesCleared: number): number {
  return Math.floor(linesCleared / LINES_PER_LEVEL) + 1;
}
