import {
  isUiSound,
  SOUND_NAMES,
  type SoundName,
} from "@fluency-arcade/core/features/sound/soundBank";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";

import click from "../../../assets/sounds/click.wav";
import close from "../../../assets/sounds/close.wav";
import comeback from "../../../assets/sounds/comeback.wav";
import count from "../../../assets/sounds/count.wav";
import dailyDone from "../../../assets/sounds/dailyDone.wav";
import go from "../../../assets/sounds/go.wav";
import groan from "../../../assets/sounds/groan.wav";
import heartBreak from "../../../assets/sounds/heartBreak.wav";
import lose from "../../../assets/sounds/lose.wav";
import miss from "../../../assets/sounds/miss.wav";
import open from "../../../assets/sounds/open.wav";
import right from "../../../assets/sounds/right.wav";
import rightLate from "../../../assets/sounds/rightLate.wav";
import rightX2 from "../../../assets/sounds/rightX2.wav";
import rightX3 from "../../../assets/sounds/rightX3.wav";
import rightX4 from "../../../assets/sounds/rightX4.wav";
import stageClear from "../../../assets/sounds/stageClear.wav";
import tick from "../../../assets/sounds/tick.wav";
import toggle from "../../../assets/sounds/toggle.wav";
import win from "../../../assets/sounds/win.wav";

/*
 * The app's sound effects and UI sounds (ADR 0016): core's note table,
 * rendered to WAV files by `scripts/renderSounds.mts`, each played by its own
 * player so it starts at once.
 */

/** Each bundled sound's file. */
const FILES: Record<SoundName, number> = {
  count,
  go,
  right,
  comeback,
  stageClear,
  heartBreak,
  tick,
  win,
  lose,
  dailyDone,
  rightX2,
  rightX3,
  rightX4,
  rightLate,
  miss,
  groan,
  click,
  toggle,
  open,
  close,
};

/** At most one UI sound starts in this window; the rest are dropped, so mashing a button ticks instead of buzzing. */
const UI_GAP_MS = 60;

const players = new Map<SoundName, ReturnType<typeof createAudioPlayer>>(
  SOUND_NAMES.map((name) => [name, createAudioPlayer(FILES[name])]),
);
let lastUi: number | null = null;

function warn(error: unknown) {
  if (__DEV__) {
    console.warn("[sound]", error);
  }
}

/** Ambient, as on the web: on an iPhone the silent switch mutes the game and the player's own music keeps playing. */
async function startAmbientSession() {
  try {
    await setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: "mixWithOthers",
    });
  } catch (error) {
    // The device keeps its default session: sounds still play.
    warn(error);
  }
}

void startAmbientSession();

async function restart(name: SoundName) {
  const player = players.get(name);

  try {
    await player?.seekTo(0);
    player?.play();
  } catch (error) {
    // No audio on this device: the game plays silently.
    warn(error);
  }
}

/** Plays a sound now, whatever the sound button says: `usePlaySound` checks it. */
export function playSound(name: SoundName) {
  if (isUiSound(name)) {
    const at = Date.now();

    if (lastUi != null && at - lastUi < UI_GAP_MS) {
      return;
    }

    lastUi = at;
  }

  void restart(name);
}
