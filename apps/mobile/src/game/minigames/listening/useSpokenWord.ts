import { LISTENING } from "@fluency-arcade/core/config/game";
import { voiceForWord } from "@fluency-arcade/core/features/sound/voices";
import { startFirstSaying } from "@fluency-arcade/core/game/minigames/listening/firstSaying";
import type { LangText } from "@fluency-arcade/core/game/types";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import type { LanguageInfo } from "@fluency-arcade/core/packs/types";
import * as Speech from "expo-speech";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import type { DeviceVoice } from "./deviceVoice";
import { useDeviceVoices } from "./useDeviceVoices";

/** Stops any saying. */
export async function stopSpeech() {
  try {
    await Speech.stop();
  } catch {
    // Nothing was being said, or the device has no speech: nothing to stop.
  }
}

/** Says `text` in the voice (the device's own speech), cutting off any saying still going; `onEnd` runs once it is said, or cut off. */
export function sayLine(
  text: string,
  lang: string,
  voice: DeviceVoice | null,
  onEnd: () => void,
): void {
  void stopSpeech();
  Speech.speak(text, {
    language: voice?.lang ?? lang,
    voice: voice?.identifier,
    onDone: onEnd,
    onStopped: onEnd,
    onError: onEnd,
  });
}

/**
 * Says Listening's word with the device's own voice (expo-speech), once as
 * the round opens and again on each `say` (or `saySlower`, at SLOWER's
 * rate), in the voice core's rules pick.
 * `onFirstSaid` runs when the first saying ends (or after `firstSayingMaxMs`
 * if the device never reports it), so the fuse waits for slow voices. Speech
 * plays even with the sound button off: it is the prompt. Mount it once per
 * round.
 */
export function useSpokenWord(
  word: LangText,
  /** The pack's preferred voices for the language, best first. */
  preferred: LanguageInfo["voices"],
  onFirstSaid: () => void,
) {
  const voices = useDeviceVoices();
  // Each round mounts saying its word, so it starts out speaking.
  const [speaking, setSpeaking] = useState(true);
  // The latest saying's number; events from one cut off by a replay are ignored.
  const current = useRef(0);
  const firstSaid = useRef(onFirstSaid);

  useEffect(() => {
    firstSaid.current = onFirstSaid;
  }, [onFirstSaid]);

  // One coin per round (the hook mounts once per word): the word is said by
  // the best female or the best male voice, and replays keep the same one.
  const [coin] = useState(Math.random);
  const voice = voiceForWord(voices, word.lang, preferred ?? [], () => coin);

  /** Starts a saying, at the voice's own rate unless given one. */
  const speak = (rate = 1) => {
    const saying = current.current + 1;
    const ended = () => {
      if (current.current === saying) {
        current.current = 0;
        setSpeaking(false);
        firstSaid.current();
      }
    };

    current.current = saying;
    Speech.speak(withoutClarifier(word.text), {
      language: voice?.lang ?? word.lang,
      voice: voice?.identifier,
      rate,
      onDone: ended,
      onStopped: ended,
      onError: ended,
    });
  };

  /** A replay: cuts off any saying still going, then says the word again at `rate`. */
  const sayAt = (rate: number) => {
    setSpeaking(true);
    current.current = 0;
    void stopSpeech();
    speak(rate);
  };
  const say = () => sayAt(1);
  const saySlower = () => sayAt(LISTENING.slowerRate);

  // The first saying, as the round opens; the round's end cuts speech off.
  const sayFirst = useEffectEvent(() => speak());

  useEffect(() => {
    const endFirstSaying = startFirstSaying({
      say: sayFirst,
      stop: () => {
        current.current = 0;
        void stopSpeech();
      },
    });
    const latest = setTimeout(
      () => firstSaid.current(),
      LISTENING.firstSayingMaxMs,
    );

    return () => {
      clearTimeout(latest);
      endFirstSaying();
    };
  }, []);

  // No voice on the device speaks the word's language: it can't be heard.
  return { speaking, say, saySlower, voiceless: voice == null };
}
