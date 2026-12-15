import { STORY_LISTEN } from "@fluency-arcade/core/config/game";
import { sceneVoices } from "@fluency-arcade/core/features/sound/voices";
import { sayingMaxMs } from "@fluency-arcade/core/features/story/scenes";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import * as Speech from "expo-speech";
import { useEffect, useEffectEvent, useState } from "react";

import type { DeviceVoice } from "@/game/minigames/listening/deviceVoice";
import { useDeviceVoices } from "@/game/minigames/listening/useDeviceVoices";
import { stopSpeech } from "@/game/minigames/listening/useSpokenWord";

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

/** A scene's speakers' voices on this device (`sceneVoices`); suspends until the device's voices are known. */
export function useSceneVoices(target: LanguageInfo) {
  return sceneVoices(useDeviceVoices(), target.code, target.voices ?? []);
}

/**
 * LISTEN's player (#594): says the scene one line at a time, STAFF and YOU
 * each in their own voice, going on to the next line once one is said
 * (or after `sayingMaxMs` when the device never says so). PAUSE stops it;
 * REPLAY, PREVIOUS and NEXT say a line again, the one before or the one
 * after. `take` counts sayings, so saying the same line again starts over.
 * Speech plays even with the sound button off: it is what LISTEN is for.
 */
export function useSceneListen(scene: Scene, target: LanguageInfo) {
  const voices = useSceneVoices(target);
  const [at, setAt] = useState({ index: 0, playing: true, take: 0 });
  const last = scene.lines.length - 1;

  /** A line has been said: go on to the next while playing. */
  const said = useEffectEvent(() => {
    if (at.playing && at.index < last) {
      setAt((a) => ({ ...a, index: a.index + 1, take: a.take + 1 }));
    }
  });

  useEffect(() => {
    const line = scene.lines[at.index];
    let live = true;
    let gap: ReturnType<typeof setTimeout> | undefined;
    const done = () => {
      if (!live) {
        return;
      }

      live = false;
      clearTimeout(wait);
      gap = setTimeout(said, STORY_LISTEN.lineGapMs);
    };
    const wait = setTimeout(done, sayingMaxMs(line.target));

    sayLine(line.target, target.code, voices[line.speaker], done);

    return () => {
      live = false;
      clearTimeout(wait);
      clearTimeout(gap);
      void stopSpeech();
    };
  }, [voices, scene, target.code, at.index, at.take]);

  /** Moves to a line and says it, playing on from there if it was playing. */
  const go = (index: number) =>
    setAt((a) => ({ ...a, index, take: a.take + 1 }));

  return {
    index: at.index,
    playing: at.playing,
    last,
    /** PAUSE stops after this; PLAY says the line again and plays on. */
    toggle: () => {
      if (at.playing) {
        void stopSpeech();
        setAt((a) => ({ ...a, playing: false }));
      } else {
        setAt((a) => ({ ...a, playing: true, take: a.take + 1 }));
      }
    },
    replay: () => go(at.index),
    previous: () => go(Math.max(0, at.index - 1)),
    next: () => go(Math.min(last, at.index + 1)),
  };
}
