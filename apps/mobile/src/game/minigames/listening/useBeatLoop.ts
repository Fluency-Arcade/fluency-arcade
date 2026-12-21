import { beatLoopRate } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { createAudioPlayer } from "expo-audio";
import { useEffect, useState } from "react";

import { useSettings } from "@/features/settings/SettingsProvider";

import beat from "../../../../assets/sounds/beat.wav";

/** The loop's player, made once for the app as the sound effects' are (`sound.ts`). */
const player = createAudioPlayer(beat);

player.loop = true;
// Faster like a tape, not stretched: a stretched drum smears.
player.shouldCorrectPitch = false;

/**
 * Dance-off's drum loop (the web's `useBeatLoop`, #827): the web's one-bar
 * `beat.wav` played on repeat by expo-audio's own looping while a round
 * runs (`on`) and the sound button is on, sped up or slowed to the stage's
 * beat like a tape. No timing code: the note's hops run on the fuse, the
 * loop is the player's. It pauses while Boom calls (`setCalling`), so the
 * call is heard, and between rounds, and carries on from where it stopped.
 */
export function useBeatLoop(on: boolean, fuseMs: number) {
  const [calling, setCalling] = useState(false);
  const playing = useSettings().sound === "on" && on && !calling;

  useEffect(() => {
    player.setPlaybackRate(beatLoopRate(fuseMs));
  }, [fuseMs]);

  useEffect(() => {
    if (!playing) {
      return;
    }

    player.play();

    return () => player.pause();
  }, [playing]);

  return setCalling;
}
