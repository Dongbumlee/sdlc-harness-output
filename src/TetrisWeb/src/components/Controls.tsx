// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Controls component — displays keyboard controls reference.
 * @module Controls
 */

/**
 * Displays a controls reference panel for the player.
 */
function Controls(): React.JSX.Element {
  return (
    <div className="controls-panel" aria-label="Keyboard controls">
      <span className="panel-label">Controls</span>
      <ul className="controls-list">
        <li><kbd>&larr;</kbd><kbd>&rarr;</kbd> Move</li>
        <li><kbd>&darr;</kbd> Soft Drop</li>
        <li><kbd>Space</kbd> Hard Drop</li>
        <li><kbd>&uarr;</kbd> Rotate CW</li>
        <li><kbd>Z</kbd> Rotate CCW</li>
        <li><kbd>C</kbd> Hold</li>
        <li><kbd>Esc</kbd> Pause</li>
      </ul>
    </div>
  );
}

export default Controls;
