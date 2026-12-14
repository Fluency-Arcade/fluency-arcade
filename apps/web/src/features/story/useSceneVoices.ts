import { sceneVoices } from "@fluency-arcade/core/features/sound/voices";
import type { LanguageInfo } from "@fluency-arcade/core/packs/types";

import { useVoices } from "../sound/useVoices";

/** A scene's speakers' voices (`sceneVoices`), kept for the scene; null while the browser's voices aren't known. */
export function useSceneVoices(target: LanguageInfo) {
  const voices = useVoices();

  return voices && sceneVoices(voices, target.code, target.voices ?? []);
}

/** Says `text` in the voice, cutting off any saying still going; `onEnd` runs once it is said, or cut off. */
export function sayLine(
  text: string,
  lang: string,
  voice: SpeechSynthesisVoice | null,
  onEnd: () => void,
): void {
  if (typeof speechSynthesis === "undefined") {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = voice?.lang ?? lang;
  utterance.voice = voice;
  utterance.addEventListener("end", onEnd);
  utterance.addEventListener("error", onEnd);
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

/** Stops whatever is being said. */
export function stopSaying(): void {
  if (typeof speechSynthesis !== "undefined") {
    speechSynthesis.cancel();
  }
}
