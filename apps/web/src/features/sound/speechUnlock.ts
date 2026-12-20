/**
 * iOS Safari lets a page's first `speechSynthesis.speak()` through only inside
 * a gesture (#1037), and the first saying of a listening round comes from a
 * timer, so the first gesture that may start speech speaks once, silently.
 * Not a pointerdown: a touch's pointerdown isn't a gesture to iOS yet.
 * Returns whether speech is unlocked.
 */
export function createSpeechUnlock(speak: () => void) {
  let spoken = false;

  return (gesture: string) => {
    if (!spoken && gesture !== "pointerdown") {
      spoken = true;
      speak();
    }

    return spoken;
  };
}

/** The page's speech unlock, run by the gesture listener in sound.ts. */
export const unlockSpeech = createSpeechUnlock(() => {
  if (typeof speechSynthesis === "undefined") {
    return;
  }

  const silence = new SpeechSynthesisUtterance(" ");

  silence.volume = 0;
  speechSynthesis.speak(silence);
});
