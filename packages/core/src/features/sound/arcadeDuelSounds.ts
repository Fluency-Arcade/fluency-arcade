/**
 * Which sounds Dance-off and Ticket office play (#942): a duel's sounds
 * (`duelSounds`), with the right answer's coin climbing with the combo
 * (`comboStep`) and each game's own on top. Pure, so it is tested in Node.
 */
import { DANCE_OFF, FUSE_SEGMENTS, FUSE_TICK_FROM } from "../../config/game.ts";
import type { DuelState } from "../../game/duel.ts";
import { comboLost } from "../../game/minigames/listening/danceOff.ts";
import { comboStep } from "./comboPitch.ts";
import { duelSounds, soloResult, type SoundView } from "./duelSounds.ts";
import { PAID_STEPS, RIGHT_STEPS, type SoundName } from "./soundBank.ts";

/** The slice of an arcade duel that its sounds follow. */
export interface ArcadeSoundView extends SoundView {
  /** Right answers in a row, counting the last one. */
  combo: number;
  /** The run of right answers the last miss ended; 0 after a right one. */
  comboLost: number;
  /** Beats left of the round's 16 (Dance-off's fuse). */
  beatsLeft: number;
}

/** What an arcade duel's sounds follow, given its fuse now. */
export function arcadeSoundView(
  state: DuelState,
  fuseLit: number,
  beatsLeft: number,
): ArcadeSoundView {
  return {
    phase: state.phase,
    count: state.count,
    fxKey: state.fxKey,
    outcome: state.outcome,
    fuseLit,
    result: soloResult(state),
    combo: state.combo,
    comboLost: comboLost(state.rounds),
    beatsLeft,
  };
}

/** Dance-off ticks on each of the round's last beats: the same last quarter as the fuse's ticks. */
const TICK_BEATS = (DANCE_OFF.roundBeats * FUSE_TICK_FROM) / FUSE_SEGMENTS;

/** A combo this long or longer lost scratches the record: the one COMBO ×n showed. */
const SCRATCH_FROM = 2;

/** Whether `next` shows a new outcome. */
const resolved = (prev: ArcadeSoundView, next: ArcadeSoundView) =>
  next.outcome != null && next.fxKey !== prev.fxKey;

/**
 * Dance-off's sounds now that it shows `next` instead of `prev`: a duel's,
 * with the right answer's coin up the combo, the record scratch as a miss
 * ends a combo of two or more, and the fuse's ticks on each of the last four
 * beats rather than its segments, so they land with the drums. A first view
 * (`prev` null) plays nothing.
 */
export function danceOffSounds(
  prev: ArcadeSoundView | null,
  next: ArcadeSoundView,
): SoundName[] {
  if (!prev) {
    return [];
  }

  const sounds = duelSounds(
    { ...prev, fuseLit: FUSE_SEGMENTS },
    { ...next, fuseLit: FUSE_SEGMENTS },
  ).map((s) => (s === "right" ? comboStep(RIGHT_STEPS, next.combo) : s));

  if (resolved(prev, next) && next.comboLost >= SCRATCH_FROM) {
    sounds.push("scratch");
  }

  if (
    next.phase === "playing" &&
    next.beatsLeft < prev.beatsLeft &&
    next.beatsLeft >= 1 &&
    next.beatsLeft <= TICK_BEATS
  ) {
    sounds.push("tick");
  }

  return sounds;
}

/** Ticket office's stamped outcome sounds, in place of a duel's. */
const STAMPED: Partial<Record<SoundName, SoundName>> = {
  heartBreak: "voided",
  stageClear: "rushHour",
};

/**
 * Ticket office's sounds now that it shows `next` instead of `prev`: a
 * duel's, with PAID stamped before the combo's coin, VOID stamped before the
 * heart breaks, RUSH HOUR's station chime in place of the stage sound, and a
 * ding as the next traveller steps up (the first is at the window as the
 * shutter goes up, on GO). A first view (`prev` null) plays nothing.
 */
export function ticketOfficeSounds(
  prev: ArcadeSoundView | null,
  next: ArcadeSoundView,
): SoundName[] {
  if (!prev) {
    return [];
  }

  const sounds = duelSounds(prev, next).map((s) =>
    s === "right" ? comboStep(PAID_STEPS, next.combo) : (STAMPED[s] ?? s),
  );

  if (prev.phase === "resolving" && next.phase === "playing") {
    sounds.push("ding");
  }

  return sounds;
}

/** The printer's tick as a digit is typed on the ticket; nothing as one is taken back. */
export const printSound = (before: string, after: string): SoundName | null =>
  after.length > before.length ? "printTick" : null;
