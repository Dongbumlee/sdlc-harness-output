// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * HoldPiece component — displays the currently held piece.
 * @module HoldPiece
 */

import { useEffect, useRef } from "react";
import type { TetrominoType } from "../domain/types.ts";
import { drawPreview } from "../renderer/canvas-renderer.ts";

/** Props for the HoldPiece component. */
interface HoldPieceProps {
  readonly holdPiece: TetrominoType | null;
  readonly canHold: boolean;
}

/**
 * Displays the held piece, dimmed when hold is unavailable.
 */
function HoldPiece({ holdPiece, canHold }: HoldPieceProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawPreview(canvasRef.current, holdPiece);
    }
  }, [holdPiece]);

  return (
    <div
      className={`hold-piece ${!canHold ? "hold-disabled" : ""}`}
      aria-label={`Hold piece: ${holdPiece ?? "empty"}`}
    >
      <span className="panel-label">Hold</span>
      <canvas
        ref={canvasRef}
        width={80}
        height={80}
        className="preview-canvas"
      />
    </div>
  );
}

export default HoldPiece;
