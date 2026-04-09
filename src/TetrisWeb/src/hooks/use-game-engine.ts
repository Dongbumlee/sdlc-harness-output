// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Custom hook that bridges the game engine to React state.
 * Manages the game loop (requestAnimationFrame) and exposes game state.
 * @module use-game-engine
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameAction, GameState } from "../domain/types.ts";
import { type GameEngine, createGameEngine } from "../domain/game-engine.ts";

/** Return type of the useGameEngine hook. */
export interface UseGameEngineResult {
  /** Current game state snapshot. */
  readonly gameState: GameState;
  /** Dispatches a player action to the engine. */
  readonly dispatch: (action: GameAction) => void;
  /** Reference to the game engine instance. */
  readonly engineRef: React.RefObject<GameEngine>;
}

/**
 * Hook that creates a game engine, runs the game loop, and provides reactive game state.
 */
export function useGameEngine(): UseGameEngineResult {
  const engineRef = useRef<GameEngine>(createGameEngine());
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const [gameState, setGameState] = useState<GameState>(
    engineRef.current.getState(),
  );

  useEffect(() => {
    const unsubscribe = engineRef.current.subscribe(setGameState);
    return unsubscribe;
  }, []);

  useEffect(() => {
    function gameLoop(timestamp: number): void {
      if (lastTimeRef.current > 0) {
        const delta = timestamp - lastTimeRef.current;
        engineRef.current.tick(delta);
      }
      lastTimeRef.current = timestamp;
      rafRef.current = requestAnimationFrame(gameLoop);
    }

    rafRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const dispatch = useCallback((action: GameAction) => {
    engineRef.current.dispatch(action);
  }, []);

  return { gameState, dispatch, engineRef };
}
