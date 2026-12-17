import { setVoiceFor } from "@fluency-arcade/core/features/sound/voices";

/**
 * Says `text` in the device's own voice for `lang` where the browser marks
 * one, else the best installed voice (`setVoiceFor`), cutting off any saying still going; `onEnd` runs once it is said, or
 * cut off.
 */
export function sayLine(text: string, lang: string, onEnd: () => void): void {
  if (typeof speechSynthesis === "undefined") {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = lang;
  utterance.voice = setVoiceFor(speechSynthesis.getVoices(), lang);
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
