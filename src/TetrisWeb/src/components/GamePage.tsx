// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * GamePage component — main game layout composing all game UI elements.
 * @module GamePage
 */

import { useEffect, useRef } from "react";
import type { GameAction } from "../domain/types.ts";
import { useGameEngine } from "../hooks/use-game-engine.ts";
import { createKeyboardController } from "../input/keyboard-controller.ts";
import GameCanvas from "./GameCanvas.tsx";
import ScorePanel from "./ScorePanel.tsx";
import NextPreview from "./NextPreview.tsx";
import HoldPiece from "./HoldPiece.tsx";
import Controls from "./Controls.tsx";

/**
 * Main game page — composes the game board, side panels, and overlays.
 */
function GamePage(): React.JSX.Element {
  const { gameState, dispatch } = useGameEngine();
  const overlayButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = createKeyboardController(
      (action: GameAction) => dispatch(action),
    );
    controller.attach();
    return () => controller.detach();
  }, [dispatch]);

  const isIdle = gameState.phase === "idle";
  const isPaused = gameState.phase === "paused";
  const isGameOver = gameState.phase === "gameover";

  useEffect(() => {
    if (isPaused || isGameOver) {
      overlayButtonRef.current?.focus();
    }
  }, [isPaused, isGameOver]);

  return (
    <div className="game-page">
      <div className="game-layout">
        <div className="left-panel">
          <HoldPiece
            holdPiece={gameState.holdPiece}
            canHold={gameState.canHold}
          />
          <Controls />
        </div>

        <div className="center-panel">
          <div className="board-container">
            <GameCanvas gameState={gameState} />
            {isIdle && (
              <div className="overlay">
                <h1>Tetris</h1>
                <button
                  type="button"
                  className="start-button"
                  onClick={() => dispatch("start")}
                  aria-label="Start game"
                >
                  Start Game
                </button>
              </div>
            )}
            {isPaused && (
              <div className="overlay">
                <h2>Paused</h2>
                <button
                  ref={overlayButtonRef}
                  type="button"
                  className="start-button"
                  onClick={() => dispatch("resume")}
                  aria-label="Resume game"
                >
                  Resume
                </button>
              </div>
            )}
            {isGameOver && (
              <div className="overlay">
                <h2>Game Over</h2>
                <p className="final-score">
                  Score: {gameState.score.toLocaleString()}
                </p>
                <button
                  ref={overlayButtonRef}
                  type="button"
                  className="start-button"
                  onClick={() => dispatch("restart")}
                  aria-label="Restart game"
                >
                  Play Again
                </button>
              </div>
            )}
          </div>
          <div className="sr-only" aria-live="polite" role="status">
            {isGameOver && `Game over. Final score: ${gameState.score}`}
            {gameState.lastLineClear && `${gameState.lastLineClear} line clear!`}
          </div>
        </div>

        <div className="right-panel">
          <ScorePanel
            score={gameState.score}
            level={gameState.level}
            linesCleared={gameState.linesCleared}
          />
          <NextPreview nextPieces={gameState.nextPieces} />
        </div>
      </div>
    </div>
  );
}

export default GamePage;
