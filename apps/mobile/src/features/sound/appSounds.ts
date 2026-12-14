import {
  SOUND_NAMES,
  type SoundName,
} from "@fluency-arcade/core/features/sound/soundBank";

/** Core's sounds that only a two-player room plays; the app has none, so they aren't bundled. */
const ROOM_SOUNDS = [
  "rivalJoined",
  "attackSent",
  "attackBlocked",
  "attackLanded",
] as const satisfies readonly SoundName[];

/** A sound the app bundles. */
export type AppSoundName = Exclude<SoundName, (typeof ROOM_SOUNDS)[number]>;

const isAppSound = (name: SoundName): name is AppSoundName =>
  !(ROOM_SOUNDS as readonly SoundName[]).includes(name);

/** The sounds the app bundles: every one of core's but the room sounds. */
export const APP_SOUND_NAMES = SOUND_NAMES.filter(isAppSound);
