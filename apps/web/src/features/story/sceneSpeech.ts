/**
 * Says `text` in the device's own voice for `lang` (only the language is set,
 * #838), cutting off any saying still going; `onEnd` runs once it is said, or
 * cut off.
 */
export function sayLine(text: string, lang: string, onEnd: () => void): void {
  if (typeof speechSynthesis === "undefined") {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = lang;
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
