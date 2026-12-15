/**
 * Avalanche run's gap (#828): Typing race's look, where a snow wave chases
 * Stik down the mountain. Worked out from the run so far and a time on
 * Typing race's clock, with no loop of its own. Plain arithmetic, so it runs
 * on Hermes too.
 */
import { AVALANCHE } from "../../../config/game.ts";
import type { Difficulty } from "../../types.ts";
import type { RaceState } from "./race.ts";
import { wordMarks } from "./raceWord.ts";

/** Where the chase stands at a moment of the run. */
export interface Avalanche {
  /** Stik's lead over the wave: 1 is the most he can have, 0 is caught. */
  lead: number;
  /** How often the wave caught Stik; shown only, never kept. */
  caught: number;
  /** When it last caught him, on the run's clock; null before it ever has. */
  caughtAt: number | null;
  /** The checkpoints passed: 0, then 1 at 0:40 and 2 at 0:20. */
  checkpoint: number;
}

const PER_MINUTE = 60_000;

/** The chase as it runs: Stik's lead in words, and the catches so far. */
interface Chase {
  lead: number;
  caught: number;
  caughtAt: number | null;
}

/** The wave gains on Stik for `ms` from `from`, `gain` words a millisecond, catching him each time it reaches him. */
function close(chase: Chase, gain: number, from: number, ms: number): Chase {
  const reach = chase.lead / gain;

  if (reach > ms) {
    return { ...chase, lead: chase.lead - gain * ms };
  }

  const caught = {
    lead: AVALANCHE.bumpLead,
    caught: chase.caught + 1,
    caughtAt: from + reach,
  };

  return close(caught, gain, from + reach, ms - reach);
}

/** The checkpoints passed `ms` after GO. */
const checkpointAt = (ms: number) =>
  AVALANCHE.checkpointsMs.filter((c) => c <= ms).length;

/**
 * The wave gains on Stik from `from` to `to`, at `pace` raised by each
 * checkpoint passed, taken a stretch between checkpoints at a time.
 */
function chaseTo(
  chase: Chase,
  pace: number,
  startedAt: number,
  from: number,
  to: number,
): Chase {
  const checkpoint = checkpointAt(from - startedAt);
  const next = AVALANCHE.checkpointsMs.at(checkpoint);
  const end = next == null ? to : Math.min(to, startedAt + next);
  const gain = (pace * (1 + AVALANCHE.paceRise * checkpoint)) / PER_MINUTE;
  const closed = close(chase, gain, from, end - from);

  return end < to ? chaseTo(closed, pace, startedAt, end, to) : closed;
}

/** The run's chase at `at`: the wave gains `pace` words a minute, and each word typed right pulls Stik a word ahead. */
export function avalancheAt(
  race: Pick<RaceState, "startedAt" | "done">,
  pace: number,
  at: number,
): Avalanche {
  const { startedAt } = race;
  let chase: Chase = { lead: AVALANCHE.maxLead, caught: 0, caughtAt: null };
  let t = startedAt;

  for (const word of race.done) {
    if (word.endedAt > at) {
      break;
    }

    chase = chaseTo(chase, pace, startedAt, t, word.endedAt);
    t = word.endedAt;

    if (word.right) {
      chase.lead = Math.min(AVALANCHE.maxLead, chase.lead + 1);
    }
  }

  chase = chaseTo(chase, pace, startedAt, t, at);

  return {
    ...chase,
    lead: chase.lead / AVALANCHE.maxLead,
    checkpoint: checkpointAt(at - startedAt),
  };
}

/**
 * The wave's starting pace in WPM: the account's best for the pack, or for a
 * guest or a first run (no best, or a best of 0) a set pace by difficulty.
 */
export const avalanchePace = (
  best: number | null,
  difficulty: Difficulty,
): number => (best ? best : AVALANCHE.setPace[difficulty]);

/** Stik's pose on the sledge, a tag of the sprite sheet. */
export type SledPose = "ride" | "cheer" | "stumble" | "tumble" | "dusted";

/**
 * Stik's pose at `at`: tumbling when the wave has just caught him, then
 * dusted with snow; stumbling over a wrong letter or just after a wrong word;
 * arms up just after a word typed right; otherwise riding.
 */
export function sledPose(
  race: Pick<RaceState, "done" | "words" | "typed" | "composing">,
  caughtAt: number | null,
  at: number,
): SledPose {
  const sinceCaught = caughtAt == null ? Infinity : at - caughtAt;

  if (sinceCaught < AVALANCHE.tumbleMs) {
    return "tumble";
  }

  if (sinceCaught < AVALANCHE.dustedMs) {
    return "dusted";
  }

  const shown = race.words.at(race.done.length)?.text ?? "";
  const slip = wordMarks(shown, race.typed, race.composing).some(
    (c) => c.mark === "wrong" || c.mark === "extra",
  );
  const last = race.done.at(-1);
  const recent = last != null && at - last.endedAt < AVALANCHE.poseMs;

  if (slip || (recent && !last.right)) {
    return "stumble";
  }

  return recent ? "cheer" : "ride";
}
