// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * SRS (Super Rotation System) wall kick offset tables.
 * Used to resolve collisions when rotating tetrominoes near walls or other pieces.
 * @module wall-kick
 */

import type { Position, RotationState, TetrominoType } from "./types.ts";

/** A wall kick offset: [column offset, row offset]. */
type KickOffset = readonly [number, number];

/** Kick table keyed by "fromRotation>toRotation". */
type KickTable = Record<string, ReadonlyArray<KickOffset>>;

/**
 * SRS wall kick data for J, L, S, T, Z pieces.
 * Each entry is: rotation transition -> array of (col, row) offsets to test.
 */
const JLSTZ_KICKS: KickTable = {
  "0>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "1>0": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "1>2": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "2>1": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "2>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  "3>2": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "3>0": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "0>3": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

/**
 * SRS wall kick data for the I piece.
 */
const I_KICKS: KickTable = {
  "0>1": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "1>0": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "1>2": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  "2>1": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "2>3": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "3>2": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "3>0": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "0>3": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

/**
 * Returns the kick offsets to test for a given piece type and rotation transition.
 */
export function getKickOffsets(
  type: TetrominoType,
  fromRotation: RotationState,
  toRotation: RotationState,
): ReadonlyArray<Position> {
  const key = `${fromRotation}>${toRotation}`;
  const table = type === "I" ? I_KICKS : JLSTZ_KICKS;
  const offsets = table[key];

  if (!offsets) {
    return [{ row: 0, col: 0 }];
  }

  return offsets.map(([col, row]) => ({ row: row === 0 ? 0 : -row, col }));
}

/**
 * Computes the next rotation state given the current state and direction.
 */
export function getNextRotation(
  current: RotationState,
  direction: "cw" | "ccw",
): RotationState {
  if (direction === "cw") {
    return ((current + 1) % 4) as RotationState;
  }
  return ((current + 3) % 4) as RotationState;
}
