import { typedInput } from "@fluency-arcade/core/game/minigames/typing-race/raceInput";
import { isWrongScript } from "@fluency-arcade/core/lib/script";
import type { Script } from "@fluency-arcade/core/packs/types";
import { useEffect, useRef, useState } from "react";

import { keepCaretAtEnd } from "./raceCaret";

/**
 * The hidden input's handlers: each change goes to the run with the syllable
 * being composed, and the input keeps only the word still being typed. A
 * word typed on the wrong keyboard (none of the language's letters) isn't
 * finished or counted, and the hint shows; the clock keeps running, so it
 * can't pause the run. The input is hidden, so the player only ever types at
 * its end: the caret is put back there after each change typed outside a
 * composition.
 */
export function useRaceInput({
  script,
  typed,
  onType,
  onEnter,
}: {
  script: Script;
  /** The current word as the run holds it. */
  typed: string;
  onType: (value: string, composing: string) => string;
  onEnter: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef("");
  // Words caught on the wrong keyboard in a row; a word on the right one clears it.
  const [caught, setCaught] = useState(0);

  /** `moveCaret` is false at a composition's end, when moving it would break the next syllable. */
  const change = (moveCaret: boolean) => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    const composing = composingRef.current;
    const typedNow = typedInput(input.value, composing, script);

    // The hint stays until a word is finished on the right keyboard.
    if (typedNow.keyboard === "wrong") {
      setCaught((n) => n + 1);
    } else if (typedNow.keyboard === "right") {
      setCaught(0);
    }

    const rest = onType(typedNow.value, composing);

    if (rest !== input.value) {
      input.value = rest;
    }

    // Moving the caret while the keyboard composes, or as it commits a
    // syllable, would break the composition of the next one.
    if (moveCaret && !composing) {
      keepCaretAtEnd(input);
    }
  };
  const onInput = () => change(true);

  // Chromium leaves the caret at the start once a syllable is committed: a
  // Space or a letter typed outside a composition goes back to the end
  // first. Never mid-composition, or as it commits, which breaks the next
  // syllable.
  useEffect(() => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    const toEnd = (e: InputEvent) => {
      if (!e.isComposing && e.inputType === "insertText") {
        keepCaretAtEnd(input);
      }
    };

    input.addEventListener("beforeinput", toEnd);

    return () => input.removeEventListener("beforeinput", toEnd);
  }, []);

  const enter = () => {
    if (isWrongScript(typed, script)) {
      setCaught((n) => n + 1);

      return;
    }

    onEnter();

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const onComposingChange = (composing: string) => {
    composingRef.current = composing;
    change(false);
  };

  return { inputRef, caught, onInput, onEnter: enter, onComposingChange };
}
