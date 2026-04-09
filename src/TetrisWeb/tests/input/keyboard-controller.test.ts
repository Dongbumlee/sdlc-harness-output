// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Unit tests for the keyboard-controller module.
 * @module keyboard-controller.test
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type KeyBindings,
  DEFAULT_KEY_BINDINGS,
  createKeyboardController,
} from "../../src/input/keyboard-controller.ts";
import type { GameAction } from "../../src/domain/types.ts";

describe("createKeyboardController", () => {
  let dispatcher: ReturnType<typeof vi.fn<(action: GameAction) => void>>;

  beforeEach(() => {
    dispatcher = vi.fn<(action: GameAction) => void>();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should map default key bindings to correct game actions", () => {
    // Arrange
    const controller = createKeyboardController(dispatcher);
    controller.attach();

    const expectedMappings: Array<[string, GameAction]> = [
      ["ArrowLeft", "moveLeft"],
      ["ArrowRight", "moveRight"],
      ["ArrowDown", "softDrop"],
      [" ", "hardDrop"],
      ["ArrowUp", "rotateCW"],
      ["z", "rotateCCW"],
      ["c", "hold"],
      ["Escape", "pause"],
    ];

    // Act
    for (const [key] of expectedMappings) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }

    // Assert
    expect(dispatcher).toHaveBeenCalledTimes(expectedMappings.length);
    for (let i = 0; i < expectedMappings.length; i++) {
      expect(dispatcher).toHaveBeenNthCalledWith(i + 1, expectedMappings[i][1]);
    }

    controller.detach();
  });

  it("should not dispatch for unmapped keys", () => {
    // Arrange
    const controller = createKeyboardController(dispatcher);
    controller.attach();

    // Act
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));

    // Assert
    expect(dispatcher).not.toHaveBeenCalled();

    controller.detach();
  });

  it("should register event listener on attach and remove on detach", () => {
    // Arrange
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const controller = createKeyboardController(dispatcher);

    // Act — attach
    controller.attach();

    // Assert — listener registered
    expect(addSpy).toHaveBeenCalledWith("keydown", expect.any(Function));

    // Act — dispatch key while attached
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(dispatcher).toHaveBeenCalledTimes(1);

    // Act — detach
    controller.detach();

    // Assert — listener removed
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));

    // Act — dispatch key after detach
    dispatcher.mockClear();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));

    // Assert — no further dispatches
    expect(dispatcher).not.toHaveBeenCalled();
  });

  it("should update bindings via setBindings", () => {
    // Arrange
    const customBindings: KeyBindings = {
      ...DEFAULT_KEY_BINDINGS,
      moveLeft: "a",
      moveRight: "d",
    };
    const controller = createKeyboardController(dispatcher);
    controller.attach();

    // Act — update bindings
    controller.setBindings(customBindings);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "d" }));

    // Assert — new bindings work
    expect(dispatcher).toHaveBeenCalledTimes(2);
    expect(dispatcher).toHaveBeenNthCalledWith(1, "moveLeft");
    expect(dispatcher).toHaveBeenNthCalledWith(2, "moveRight");

    // Act — old bindings should not match
    dispatcher.mockClear();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));

    // Assert
    expect(dispatcher).not.toHaveBeenCalled();

    controller.detach();
  });

  it("should prevent default on mapped keys", () => {
    // Arrange
    const controller = createKeyboardController(dispatcher);
    controller.attach();
    const event = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      cancelable: true,
    });
    const preventSpy = vi.spyOn(event, "preventDefault");

    // Act
    window.dispatchEvent(event);

    // Assert
    expect(preventSpy).toHaveBeenCalled();

    controller.detach();
  });
});
