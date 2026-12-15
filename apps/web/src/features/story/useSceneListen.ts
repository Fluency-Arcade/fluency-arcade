import { STORY_LISTEN } from "@fluency-arcade/core/config/game";
import { sayingMaxMs } from "@fluency-arcade/core/features/story/scenes";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import { useEffect, useEffectEvent, useState } from "react";

import { useVoices } from "../sound/useVoices";
import { sayLine, stopSaying } from "./sceneSpeech";

/**
 * LISTEN's player (#594): says the scene one line at a time in the device's
 * voice for the language, once the browser's voices are known, going on to
 * the next line once one is said
 * (or after `sayingMaxMs` when the browser never says so). PAUSE stops it;
 * REPLAY, PREVIOUS and NEXT say a line again, the one before or the one
 * after. `take` counts sayings, so saying the same line again starts over.
 */
export function useSceneListen(scene: Scene, target: LanguageInfo) {
  const voices = useVoices();
  const [at, setAt] = useState({ index: 0, playing: true, take: 0 });
  const last = scene.lines.length - 1;

  /** A line has been said: go on to the next while playing. */
  const said = useEffectEvent(() => {
    if (at.playing && at.index < last) {
      setAt((a) => ({ ...a, index: a.index + 1, take: a.take + 1 }));
    }
  });

  useEffect(() => {
    if (!voices) {
      return;
    }

    const line = scene.lines[at.index];
    let live = true;
    let gap = 0;
    const done = () => {
      if (!live) {
        return;
      }

      live = false;
      window.clearTimeout(wait);
      gap = window.setTimeout(said, STORY_LISTEN.lineGapMs);
    };
    const wait = window.setTimeout(done, sayingMaxMs(line.target));

    sayLine(line.target, target.code, done);

    return () => {
      live = false;
      window.clearTimeout(wait);
      window.clearTimeout(gap);
      stopSaying();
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
        stopSaying();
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
