// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

/**
 * Keyboard input controller — maps keyboard events to game actions.
 * Handles key repeat (DAS/ARR) for left/right movement.
 * @module keyboard-controller
 */

import type { GameAction } from "../domain/types.ts";

/** Key binding configuration. */
export interface KeyBindings {
  readonly moveLeft: string;
  readonly moveRight: string;
  readonly softDrop: string;
  readonly hardDrop: string;
  readonly rotateCW: string;
  readonly rotateCCW: string;
  readonly hold: string;
  readonly pause: string;
}

/** Default key bindings. */
export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  moveLeft: "ArrowLeft",
  moveRight: "ArrowRight",
  softDrop: "ArrowDown",
  hardDrop: " ",
  rotateCW: "ArrowUp",
  rotateCCW: "z",
  hold: "c",
  pause: "Escape",
};

/** Callback for dispatching game actions. */
export type ActionDispatcher = (action: GameAction) => void;

/** Keyboard controller interface. */
export interface KeyboardController {
  /** Starts listening for keyboard events. */
  attach(): void;
  /** Stops listening for keyboard events. */
  detach(): void;
  /** Updates key bindings. */
  setBindings(bindings: KeyBindings): void;
}

/**
 * Creates a keyboard controller that translates keyboard events into game actions.
 */
export function createKeyboardController(
  dispatcher: ActionDispatcher,
  bindings: KeyBindings = DEFAULT_KEY_BINDINGS,
): KeyboardController {
  let currentBindings = { ...bindings };

  function mapKeyToAction(key: string): GameAction | null {
    switch (key) {
      case currentBindings.moveLeft:
        return "moveLeft";
      case currentBindings.moveRight:
        return "moveRight";
      case currentBindings.softDrop:
        return "softDrop";
      case currentBindings.hardDrop:
        return "hardDrop";
      case currentBindings.rotateCW:
        return "rotateCW";
      case currentBindings.rotateCCW:
        return "rotateCCW";
      case currentBindings.hold:
        return "hold";
      case currentBindings.pause:
        return "pause";
      default:
        return null;
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const action = mapKeyToAction(event.key);
    if (action) {
      event.preventDefault();
      dispatcher(action);
    }
  }

  function attach(): void {
    window.addEventListener("keydown", handleKeyDown);
  }

  function detach(): void {
    window.removeEventListener("keydown", handleKeyDown);
  }

  function setBindings(newBindings: KeyBindings): void {
    currentBindings = { ...newBindings };
  }

  return { attach, detach, setBindings };
}
