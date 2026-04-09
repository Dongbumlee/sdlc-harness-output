// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the ScorePanel component.
 * @module ScorePanel.test
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ScorePanel from "../../src/components/ScorePanel.tsx";

describe("ScorePanel", () => {
  it("should render score, level, and lines values", () => {
    // Arrange & Act
    render(<ScorePanel score={250} level={3} linesCleared={15} />);

    // Assert
    expect(screen.getByText("250")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
  });

  it("should render labels for each stat", () => {
    // Arrange & Act
    render(<ScorePanel score={0} level={1} linesCleared={0} />);

    // Assert
    expect(screen.getByText("Score")).toBeInTheDocument();
    expect(screen.getByText("Level")).toBeInTheDocument();
    expect(screen.getByText("Lines")).toBeInTheDocument();
  });

  it("should format large score with toLocaleString", () => {
    // Arrange & Act
    render(<ScorePanel score={1234567} level={10} linesCleared={99} />);

    // Assert
    const formatted = (1234567).toLocaleString();
    expect(screen.getByText(formatted)).toBeInTheDocument();
  });

  it("should have correct aria-label on the panel", () => {
    // Arrange & Act
    render(<ScorePanel score={0} level={1} linesCleared={0} />);

    // Assert
    expect(screen.getByLabelText("Score information")).toBeInTheDocument();
  });
});
