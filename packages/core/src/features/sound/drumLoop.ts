/**
 * Dance-off's drum loop as data (ADR 0016), in the sound bank's voices:
 * rendered to one WAV by `pnpm --filter @fluency-arcade/web beat`.
 */
import type { Voice } from "./soundBank.ts";

/** Dance-off's drum loop (#827): one bar of four beats at `DANCE_OFF.loopBpm`, played on repeat at the stage's beat. */
export const DRUM_LOOP_MS = 2_000;

/** A kick: a low thump falling fast. */
const kick = (start: number): Voice => ({
  wave: "triangle",
  freq: 150,
  slideTo: 45,
  start,
  length: 140,
  level: 0.6,
});

/** A snare: a short burst of the noise. */
const snare = (start: number): Voice => ({
  wave: "noise",
  start,
  length: 90,
  level: 0.35,
});

/** A closed hat: a tiny high tick on the off-beats. */
const hat = (start: number): Voice => ({
  wave: "triangle",
  freq: 2093,
  start,
  length: 20,
  level: 0.2,
});

/** Kick on 1 and 3 (and the "and" of 3), snare on 2 and 4, a hat between every beat. */
export const DRUM_LOOP: Voice[] = [
  kick(0),
  hat(250),
  snare(500),
  hat(750),
  kick(1_000),
  kick(1_250),
  hat(1_250),
  snare(1_500),
  hat(1_750),
];
