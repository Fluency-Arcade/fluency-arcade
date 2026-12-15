import { DANCE_OFF } from "@fluency-arcade/core/config/game";
import { beatLoopRate } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { useEffect, useRef } from "react";

import { useSoundOn } from "@/features/sound/soundSetting";

/** Starts the loop; a refusal leaves the round to run without its beat. */
async function startLoop(audio: HTMLAudioElement) {
  try {
    await audio.play();
  } catch {
    // The browser won't play before the player's first press, or the file
    // didn't load: the round goes on without its beat.
  }
}

/**
 * Dance-off's drum loop (#827) on the `<audio>` element given `ref`: one
 * short file played on repeat with the browser's own looping while a round
 * runs (`on`) and sound is on, sped up or slowed to the stage's beat. No
 * timing code: the note's hops are CSS, the loop is the browser's. `duck`
 * turns it down while Boom calls, so the call is heard over it.
 */
export function useBeatLoop(on: boolean, fuseMs: number) {
  const ref = useRef<HTMLAudioElement>(null);
  const playing = useSoundOn() && on;

  useEffect(() => {
    const audio = ref.current;

    if (!audio || !playing) {
      return;
    }

    void startLoop(audio);

    return () => audio.pause();
  }, [playing]);

  useEffect(() => {
    const audio = ref.current;

    if (audio) {
      // Faster like a tape, not stretched: a stretched drum smears.
      audio.preservesPitch = false;
      audio.playbackRate = beatLoopRate(fuseMs);
    }
  }, [fuseMs]);

  const duck = (calling: boolean) => {
    if (ref.current) {
      ref.current.volume = calling ? DANCE_OFF.duckedVolume : 1;
    }
  };

  return { ref, duck };
}
