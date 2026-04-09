// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the Controls component.
 * @module Controls.test
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Controls from "../../src/components/Controls.tsx";

describe("Controls", () => {
  it("should have correct aria-label", () => {
    // Arrange & Act
    render(<Controls />);

    // Assert
    expect(screen.getByLabelText("Keyboard controls")).toBeInTheDocument();
  });

  it("should render the Controls heading", () => {
    // Arrange & Act
    render(<Controls />);

    // Assert
    expect(screen.getByText("Controls")).toBeInTheDocument();
  });

  it("should render all keyboard control descriptions", () => {
    // Arrange & Act
    render(<Controls />);

    // Assert
    expect(screen.getByText(/Move/)).toBeInTheDocument();
    expect(screen.getByText(/Soft Drop/)).toBeInTheDocument();
    expect(screen.getByText(/Hard Drop/)).toBeInTheDocument();
    expect(screen.getByText(/Rotate CW/)).toBeInTheDocument();
    expect(screen.getByText(/Rotate CCW/)).toBeInTheDocument();
    expect(screen.getByText(/Hold/)).toBeInTheDocument();
    expect(screen.getByText(/Pause/)).toBeInTheDocument();
  });

  it("should render all seven control list items", () => {
    // Arrange & Act
    render(<Controls />);

    // Assert
    const listItems = screen.getAllByRole("listitem");
    expect(listItems).toHaveLength(7);
  });
});
