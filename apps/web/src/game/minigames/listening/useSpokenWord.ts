import { LISTENING } from "@fluency-arcade/core/config/game";
import { startFirstSaying } from "@fluency-arcade/core/game/minigames/listening/firstSaying";
import type { LangText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo } from "@fluency-arcade/core/packs/types";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useSpeech } from "@/features/sound/useSpeech";

/**
 * Says Listening's word with the browser's own speech (`useSpeech`), once as
 * the round opens and again on each `say` (or `saySlower`, at SLOWER's
 * rate). `onFirstSaid` runs when the first saying ends (or after
 * `firstSayingMaxMs` if the browser never reports it), so the fuse waits for
 * slow voices. Mount it once per round.
 */
export function useSpokenWord(
  word: LangText,
  /** The pack's preferred voices for the language, best first. */
  preferred: LanguageInfo["voices"],
  onFirstSaid: () => void,
) {
  const speech = useSpeech(word.lang, preferred);
  // Each round mounts saying its word, so it starts out speaking (where the browser can speak).
  const [speaking, setSpeaking] = useState(
    () => typeof speechSynthesis !== "undefined",
  );
  const firstSaid = useRef(onFirstSaid);

  useEffect(() => {
    firstSaid.current = onFirstSaid;
  }, [onFirstSaid]);

  /** Starts a saying, at the voice's own rate unless given one. */
  const speak = (rate = 1) => {
    speech.say(
      word.text,
      () => {
        setSpeaking(false);
        firstSaid.current();
      },
      rate,
    );
  };

  /** A replay: cuts off any saying still going, then says the word again. */
  const sayAt = (rate: number) => {
    setSpeaking(true);
    speak(rate);
  };
  const say = () => sayAt(1);
  const saySlower = () => sayAt(LISTENING.slowerRate);

  // The first saying, as the round opens; the round's end cuts speech off.
  const sayFirst = useEffectEvent(() => speak());
  const stopSaying = useEffectEvent(() => speech.stop());

  useEffect(() => {
    const endFirstSaying = startFirstSaying({
      say: sayFirst,
      stop: stopSaying,
    });
    const latest = window.setTimeout(
      () => firstSaid.current(),
      LISTENING.firstSayingMaxMs,
    );

    return () => {
      window.clearTimeout(latest);
      endFirstSaying();
    };
  }, []);

  return { speaking, say, saySlower, voiceless: speech.voiceless };
}
