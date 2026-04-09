// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the bag-randomizer module.
 * Verifies 7-bag property, peek vs. next semantics, and queue management.
 */

import { describe, expect, it } from "vitest";
import { createBagRandomizer } from "../../src/domain/bag-randomizer.ts";
import type { TetrominoType } from "../../src/domain/types.ts";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

describe("createBagRandomizer", () => {
  it("should create a randomizer with a non-empty queue", () => {
    // Arrange & Act
    const bag = createBagRandomizer();

    // Assert
    const queue = bag.getQueue();
    expect(queue.length).toBeGreaterThanOrEqual(14);
  });

  it("should accept an initial queue for saved state restoration", () => {
    // Arrange
    const initialQueue: TetrominoType[] = ["I", "T", "O"];

    // Act
    const bag = createBagRandomizer(initialQueue);

    // Assert
    expect(bag.next()).toBe("I");
    expect(bag.next()).toBe("T");
    expect(bag.next()).toBe("O");
  });
});

describe("BagRandomizer.next", () => {
  it("should return a valid tetromino type", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act
    const piece = bag.next();

    // Assert
    expect(ALL_TYPES).toContain(piece);
  });

  it("should consume pieces from the queue", () => {
    // Arrange
    const bag = createBagRandomizer();
    const initialLength = bag.getQueue().length;

    // Act
    bag.next();

    // Assert
    expect(bag.getQueue().length).toBeLessThan(initialLength);
  });

  it("should enforce the 7-bag property — each piece appears once per bag", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act — draw 7 pieces (one full bag)
    const firstBag: TetrominoType[] = [];
    for (let i = 0; i < 7; i++) {
      firstBag.push(bag.next());
    }

    // Assert — should contain each type exactly once
    const sorted = [...firstBag].sort();
    const expectedSorted = [...ALL_TYPES].sort();
    expect(sorted).toEqual(expectedSorted);
  });

  it("should produce a second complete bag after the first", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act — skip first 7, draw next 7
    for (let i = 0; i < 7; i++) {
      bag.next();
    }
    const secondBag: TetrominoType[] = [];
    for (let i = 0; i < 7; i++) {
      secondBag.push(bag.next());
    }

    // Assert
    const sorted = [...secondBag].sort();
    const expectedSorted = [...ALL_TYPES].sort();
    expect(sorted).toEqual(expectedSorted);
  });

  it("should auto-refill the queue when it runs low", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act — draw many pieces
    for (let i = 0; i < 50; i++) {
      const piece = bag.next();
      expect(ALL_TYPES).toContain(piece);
    }

    // Assert — queue should still have items
    expect(bag.getQueue().length).toBeGreaterThan(0);
  });
});

describe("BagRandomizer.peek", () => {
  it("should return upcoming pieces without consuming them", () => {
    // Arrange
    const bag = createBagRandomizer();
    const peeked = bag.peek(3);

    // Act — peek again
    const peekedAgain = bag.peek(3);

    // Assert — same pieces, nothing consumed
    expect(peekedAgain).toEqual(peeked);
  });

  it("should return the requested number of pieces", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act
    const peeked = bag.peek(5);

    // Assert
    expect(peeked).toHaveLength(5);
  });

  it("should return the same first piece that next() would return", () => {
    // Arrange
    const bag = createBagRandomizer();
    const peeked = bag.peek(1);

    // Act
    const next = bag.next();

    // Assert
    expect(peeked[0]).toBe(next);
  });

  it("should not consume pieces from the queue", () => {
    // Arrange
    const bag = createBagRandomizer();
    const firstBefore = bag.peek(3);

    // Act
    bag.peek(5);

    // Assert — first 3 pieces should be unchanged
    const firstAfter = bag.peek(3);
    expect(firstAfter).toEqual(firstBefore);
  });
});

describe("BagRandomizer.getQueue", () => {
  it("should return a copy of the queue (not a reference)", () => {
    // Arrange
    const bag = createBagRandomizer();

    // Act
    const queue1 = bag.getQueue();
    const queue2 = bag.getQueue();

    // Assert
    expect(queue1).toEqual(queue2);
    expect(queue1).not.toBe(queue2);
  });
});
