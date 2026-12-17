import {
  setVoiceFor,
  speaksLanguage,
} from "@fluency-arcade/core/features/sound/voices";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { useRef } from "react";

import { useVoices } from "./useVoices";

/**
 * The browser's own speech in one language, in the voice the device has
 * chosen for it where the browser marks one (Safari, #838), else the best
 * installed voice (Chrome, `setVoiceFor`).
 * `say` cuts off any saying still going;
 * `onEnd` runs when the saying ends, never for one cut off. Speech plays
 * even with the sound button off: it is what the player asked to hear.
 */
export function useSpeech(lang: string) {
  const voices = useVoices();
  const speaks = voices != null && speaksLanguage(voices, lang);
  // The latest saying; events from one cut off by a newer one are ignored.
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  /** Stops any saying; its `onEnd` never runs. */
  const stop = () => {
    current.current = null;

    if (typeof speechSynthesis !== "undefined") {
      speechSynthesis.cancel();
    }
  };

  /** Says `text` (a clarifier left out), at the voice's own rate unless given one. */
  const say = (text: string, onEnd: () => void, rate = 1) => {
    if (typeof speechSynthesis === "undefined") {
      onEnd();

      return;
    }

    stop();
    const utterance = new SpeechSynthesisUtterance(withoutClarifier(text));

    utterance.lang = lang;
    utterance.voice = voices && setVoiceFor(voices, lang);
    utterance.rate = rate;

    const ended = () => {
      if (current.current === utterance) {
        current.current = null;
        onEnd();
      }
    };

    utterance.addEventListener("end", ended);
    utterance.addEventListener("error", ended);
    current.current = utterance;
    speechSynthesis.speak(utterance);
  };

  return {
    say,
    stop,
    /** A voice that speaks the language is known: it can be heard. */
    canSay: speaks,
    /** The voices are known and none speaks the language: it can't be heard. */
    voiceless: voices != null && !speaks,
  };
}
