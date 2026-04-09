// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the local-storage-adapter module.
 * @module local-storage-adapter.test
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLocalStorageAdapter } from "../../src/persistence/local-storage-adapter.ts";
import type {
  GameSettings,
  HighScoreEntry,
} from "../../src/persistence/persistence-adapter.ts";

describe("createLocalStorageAdapter", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  function makeEntry(score: number, level = 1, lines = 10): HighScoreEntry {
    return {
      score,
      level,
      linesCleared: lines,
      date: new Date().toISOString(),
    };
  }

  describe("saveHighScore / getHighScores", () => {
    it("should round-trip a single high score entry", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();
      const entry = makeEntry(5000, 3, 20);

      // Act
      adapter.saveHighScore(entry);
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toHaveLength(1);
      expect(scores[0]).toEqual(entry);
    });

    it("should return scores sorted descending by score", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();

      // Act
      adapter.saveHighScore(makeEntry(100));
      adapter.saveHighScore(makeEntry(500));
      adapter.saveHighScore(makeEntry(300));
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toHaveLength(3);
      expect(scores[0].score).toBe(500);
      expect(scores[1].score).toBe(300);
      expect(scores[2].score).toBe(100);
    });

    it("should limit stored scores to 10", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();

      // Act — save 12 entries
      for (let i = 1; i <= 12; i++) {
        adapter.saveHighScore(makeEntry(i * 100));
      }
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toHaveLength(10);
      expect(scores[0].score).toBe(1200);
      expect(scores[9].score).toBe(300);
    });

    it("should respect custom limit parameter", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();
      for (let i = 1; i <= 5; i++) {
        adapter.saveHighScore(makeEntry(i * 100));
      }

      // Act
      const top3 = adapter.getHighScores(3);

      // Assert
      expect(top3).toHaveLength(3);
      expect(top3[0].score).toBe(500);
    });
  });

  describe("getHighScores — edge cases", () => {
    it("should return empty array when localStorage is empty", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();

      // Act
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toEqual([]);
    });

    it("should return empty array when localStorage has corrupted JSON", () => {
      // Arrange
      localStorage.setItem("tetris_high_scores", "not-valid-json{{{");
      const adapter = createLocalStorageAdapter();

      // Act
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toEqual([]);
    });

    it("should return empty array when stored value is not an array", () => {
      // Arrange
      localStorage.setItem("tetris_high_scores", JSON.stringify({ foo: 1 }));
      const adapter = createLocalStorageAdapter();

      // Act
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toEqual([]);
    });

    it("should filter out invalid entries from stored array", () => {
      // Arrange
      const validEntry = makeEntry(1000);
      const invalidEntries = [
        { score: "not-a-number", level: 1, linesCleared: 10, date: "2024" },
        { score: 500 },
        null,
        42,
        "string",
      ];
      localStorage.setItem(
        "tetris_high_scores",
        JSON.stringify([validEntry, ...invalidEntries]),
      );
      const adapter = createLocalStorageAdapter();

      // Act
      const scores = adapter.getHighScores();

      // Assert
      expect(scores).toHaveLength(1);
      expect(scores[0]).toEqual(validEntry);
    });
  });

  describe("saveSettings / getSettings", () => {
    it("should round-trip game settings", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();
      const settings: GameSettings = {
        keyBindings: { moveLeft: "a", moveRight: "d" },
      };

      // Act
      adapter.saveSettings(settings);
      const loaded = adapter.getSettings();

      // Assert
      expect(loaded).toEqual(settings);
    });

    it("should return null when no settings are saved", () => {
      // Arrange
      const adapter = createLocalStorageAdapter();

      // Act
      const settings = adapter.getSettings();

      // Assert
      expect(settings).toBeNull();
    });

    it("should return null when settings JSON is corrupted", () => {
      // Arrange
      localStorage.setItem("tetris_settings", "{{invalid}}");
      const adapter = createLocalStorageAdapter();

      // Act
      const settings = adapter.getSettings();

      // Assert
      expect(settings).toBeNull();
    });
  });
});
