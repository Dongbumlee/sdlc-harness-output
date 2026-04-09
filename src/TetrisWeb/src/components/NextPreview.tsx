// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * NextPreview component — shows upcoming pieces using small canvas elements.
 * @module NextPreview
 */

import { useEffect, useRef } from "react";
import type { TetrominoType } from "../domain/types.ts";
import { drawPreview } from "../renderer/canvas-renderer.ts";

/** Props for the NextPreview component. */
interface NextPreviewProps {
  readonly nextPieces: ReadonlyArray<TetrominoType>;
}

/** Single preview canvas for one piece. */
function PreviewCanvas({ type }: { readonly type: TetrominoType }): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawPreview(canvasRef.current, type);
    }
  }, [type]);

  return (
    <canvas
      ref={canvasRef}
      width={80}
      height={80}
      className="preview-canvas"
      aria-label={`Next piece: ${type}`}
    />
  );
}

/**
 * Displays the upcoming pieces in a vertical stack.
 */
function NextPreview({ nextPieces }: NextPreviewProps): React.JSX.Element {
  return (
    <div className="next-preview" aria-label="Next pieces">
      <span className="panel-label">Next</span>
      {nextPieces.map((type, index) => (
        <PreviewCanvas key={`${type}-${index}`} type={type} />
      ))}
    </div>
  );
}

export default NextPreview;
