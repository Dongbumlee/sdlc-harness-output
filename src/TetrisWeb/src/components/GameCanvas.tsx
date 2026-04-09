// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * GameCanvas component — renders the Tetris game board using HTML5 Canvas.
 * @module GameCanvas
 */

import { useEffect, useRef } from "react";
import type { GameState } from "../domain/types.ts";
import {
  createCanvasRenderer,
  DEFAULT_RENDERER_CONFIG,
} from "../renderer/canvas-renderer.ts";

/** Props for the GameCanvas component. */
interface GameCanvasProps {
  /** Current game state to render. */
  readonly gameState: GameState;
}

/**
 * Renders the Tetris board onto an HTML5 Canvas element.
 */
function GameCanvas({ gameState }: GameCanvasProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createCanvasRenderer> | null>(
    null,
  );

  useEffect(() => {
    if (canvasRef.current && !rendererRef.current) {
      rendererRef.current = createCanvasRenderer(canvasRef.current);
    }
  }, []);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.render(gameState);
    }
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={DEFAULT_RENDERER_CONFIG.cellSize * 10}
      height={DEFAULT_RENDERER_CONFIG.cellSize * 20}
      className="game-canvas"
      aria-label="Tetris game board"
      role="img"
    />
  );
}

export default GameCanvas;
