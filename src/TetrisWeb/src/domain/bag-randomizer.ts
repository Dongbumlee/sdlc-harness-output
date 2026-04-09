// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * 7-bag randomizer for tetromino generation.
 * Ensures each of the 7 piece types appears exactly once per bag before repeating.
 * @module bag-randomizer
 */

import type { TetrominoType } from "./types.ts";

/** All seven standard tetromino types. */
const ALL_TYPES: ReadonlyArray<TetrominoType> = [
  "I", "O", "T", "S", "Z", "J", "L",
];

/**
 * Fisher-Yates shuffle (in-place) for an array.
 */
function shuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Generates a new shuffled bag of all 7 tetromino types.
 */
function generateBag(): TetrominoType[] {
  return shuffle([...ALL_TYPES]);
}

/**
 * Creates a bag randomizer that yields pieces in 7-bag order.
 * Maintains a queue so upcoming pieces can be previewed.
 */
export interface BagRandomizer {
  /** Removes and returns the next piece from the queue. */
  next(): TetrominoType;
  /** Returns upcoming pieces without consuming them. */
  peek(count: number): ReadonlyArray<TetrominoType>;
  /** Returns a snapshot of the internal queue for serialization. */
  getQueue(): ReadonlyArray<TetrominoType>;
}

/**
 * Creates a new bag randomizer with an initial queue.
 * @param initialQueue Optional pre-filled queue (for restoring saved state).
 */
export function createBagRandomizer(
  initialQueue?: ReadonlyArray<TetrominoType>,
): BagRandomizer {
  const queue: TetrominoType[] = initialQueue
    ? [...initialQueue]
    : [...generateBag(), ...generateBag()];

  function ensureMinQueue(minSize: number): void {
    while (queue.length < minSize) {
      queue.push(...generateBag());
    }
  }

  return {
    next(): TetrominoType {
      ensureMinQueue(14);
      return queue.shift()!;
    },

    peek(count: number): ReadonlyArray<TetrominoType> {
      ensureMinQueue(count + 7);
      return queue.slice(0, count);
    },

    getQueue(): ReadonlyArray<TetrominoType> {
      return [...queue];
    },
  };
}
