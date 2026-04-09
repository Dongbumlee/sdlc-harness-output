// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * LocalStorage implementation of the PersistenceAdapter.
 * Stores high scores and game settings in the browser's localStorage.
 * @module local-storage-adapter
 */

import type {
  GameSettings,
  HighScoreEntry,
  PersistenceAdapter,
} from "./persistence-adapter.ts";

const HIGH_SCORES_KEY = "tetris_high_scores";
const SETTINGS_KEY = "tetris_settings";
const DEFAULT_LIMIT = 10;

/**
 * Type guard to validate that a parsed JSON value is a valid HighScoreEntry.
 */
function isValidHighScoreEntry(entry: unknown): entry is HighScoreEntry {
  return (
    typeof entry === "object" &&
    entry !== null &&
    typeof (entry as Record<string, unknown>).score === "number" &&
    typeof (entry as Record<string, unknown>).level === "number" &&
    typeof (entry as Record<string, unknown>).linesCleared === "number" &&
    typeof (entry as Record<string, unknown>).date === "string"
  );
}

/**
 * Creates a localStorage-backed persistence adapter.
 */
export function createLocalStorageAdapter(): PersistenceAdapter {
  function saveHighScore(entry: HighScoreEntry): void {
    const scores = getHighScores();
    const updated = [...scores, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, DEFAULT_LIMIT);

    try {
      localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(updated));
    } catch {
      // Storage full or unavailable — silently ignore
    }
  }

  function getHighScores(limit = DEFAULT_LIMIT): ReadonlyArray<HighScoreEntry> {
    try {
      const raw = localStorage.getItem(HIGH_SCORES_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidHighScoreEntry).slice(0, limit);
    } catch {
      return [];
    }
  }

  function saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage full or unavailable — silently ignore
    }
  }

  function getSettings(): GameSettings | null {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as GameSettings;
    } catch {
      return null;
    }
  }

  return { saveHighScore, getHighScores, saveSettings, getSettings };
}
