// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * ScorePanel component — displays score, level, and lines cleared.
 * @module ScorePanel
 */

/** Props for the ScorePanel component. */
interface ScorePanelProps {
  readonly score: number;
  readonly level: number;
  readonly linesCleared: number;
}

/**
 * Displays the current score, level, and lines cleared.
 */
function ScorePanel({ score, level, linesCleared }: ScorePanelProps): React.JSX.Element {
  return (
    <div className="score-panel" aria-label="Score information">
      <div className="score-item">
        <span className="score-label">Score</span>
        <span className="score-value">{score.toLocaleString()}</span>
      </div>
      <div className="score-item">
        <span className="score-label">Level</span>
        <span className="score-value">{level}</span>
      </div>
      <div className="score-item">
        <span className="score-label">Lines</span>
        <span className="score-value">{linesCleared}</span>
      </div>
    </div>
  );
}

export default ScorePanel;
