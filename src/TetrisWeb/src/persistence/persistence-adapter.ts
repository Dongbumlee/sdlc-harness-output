// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Persistence adapter interface.
 * Abstracts storage operations so the domain layer doesn't depend on a specific storage mechanism.
 * MVP uses localStorage; stretch goals swap in an API-backed adapter via Dependency Inversion.
 * @module persistence-adapter
 */

/** High score entry. */
export interface HighScoreEntry {
  readonly score: number;
  readonly level: number;
  readonly linesCleared: number;
  readonly date: string;
}

/** Game settings that can be persisted. */
export interface GameSettings {
  readonly keyBindings?: Record<string, string>;
}

/**
 * Persistence adapter interface — implemented by storage backends.
 */
export interface PersistenceAdapter {
  /** Saves a high score entry. */
  saveHighScore(entry: HighScoreEntry): void;
  /** Returns the top N high scores, sorted descending. */
  getHighScores(limit?: number): ReadonlyArray<HighScoreEntry>;
  /** Saves game settings. */
  saveSettings(settings: GameSettings): void;
  /** Loads saved game settings. */
  getSettings(): GameSettings | null;
}
