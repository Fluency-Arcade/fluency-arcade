/**
 * The word stats page's speed lanes (#647): one word's answers over a time
 * range, cut into time slots, with each game's typical speed in every slot.
 * Plain functions, so the mobile app's word stats page (#1049) can draw the
 * same charts.
 */
import { WORDBOOK } from "../../config/game.ts";
import { answerHeight, typicalMs } from "./answerTimes.ts";
import { type WhereLine, whereLines } from "./whereLines.ts";
import type { StatsAnswer } from "./wordHistory.ts";

/** The page's time ranges: 7 DAYS, 30 DAYS (the default) and ALL TIME. */
export const SPEED_RANGES = ["7d", "30d", "all"] as const;
export type SpeedRange = (typeof SPEED_RANGES)[number];

const DAY_MS = 86_400_000;

/** A speed lane: FAST, OK or SLOW. */
export type Lane = "fast" | "ok" | "slow";

/** The lane a right answer's time falls in. */
export const laneOf = (ms: number): Lane =>
  ms < WORDBOOK.laneOkFromMs
    ? "fast"
    : ms > WORDBOOK.laneSlowOverMs
      ? "slow"
      : "ok";

const okFrom = answerHeight(WORDBOOK.laneOkFromMs);
const slowFrom = answerHeight(WORDBOOK.laneSlowOverMs);

/** The lanes' bands on a chart, slowest on top: heights from 0 (bottom, quickest) to 1, as `answerHeight` places a time. */
export const LANES: readonly { lane: Lane; from: number; to: number }[] = [
  { lane: "slow", from: slowFrom, to: 1 },
  { lane: "ok", from: okFrom, to: slowFrom },
  { lane: "fast", from: 0, to: okFrom },
];

/** Days in each time slot: a point a day, every 3 days, or every week. */
const SLOT_DAYS = { "7d": 1, "30d": 3, all: 7 } as const satisfies Record<
  SpeedRange,
  number
>;

/** Days a fixed range covers. */
const RANGE_DAYS = { "7d": 7, "30d": 30 } as const;

/**
 * A range's time slots, rolling and ending now like the Progress page's:
 * how many, how long each is, when the first starts, and the first day
 * under the chart (the day `count` slots back from today).
 */
export type SpeedSlots = {
  count: number;
  slotMs: number;
  from: Date;
  firstDay: Date;
};

/** The slots of `range` as of `now`; ALL TIME reaches back, in whole weeks, to the word's first answer. */
export function speedSlots(
  range: SpeedRange,
  firstAt: Date,
  now: Date,
): SpeedSlots {
  const slotDays = SLOT_DAYS[range];
  const days =
    range === "all"
      ? // The first answer's day counts, so it sits inside the first slot.
        Math.floor((now.getTime() - firstAt.getTime()) / DAY_MS) + 1
      : RANGE_DAYS[range];
  const count = Math.max(1, Math.ceil(days / slotDays));
  const span = count * slotDays * DAY_MS;

  return {
    count,
    slotMs: slotDays * DAY_MS,
    from: new Date(now.getTime() - span),
    firstDay: new Date(now.getTime() - span + DAY_MS),
  };
}

/** One time slot of a game's speed lane. */
export type SpeedSlot = {
  /** The median time of the slot's right answers; null with none, so the line skips it. */
  typicalMs: number | null;
  /** Wrong answers and timeouts in the slot. */
  misses: number;
};

/**
 * One BY GAME row of the word stats page: a game and direction, its right
 * answers out of all in the range, whether it trips the player up there,
 * its typical speed over the range, and its slots, oldest first.
 */
export type SpeedGame = WhereLine & {
  weak: boolean;
  typicalMs: number | null;
  slots: SpeedSlot[];
};

/** A game and direction's key, the same in every range. */
export const gameKey = (line: Pick<WhereLine, "minigame" | "direction">) =>
  line.direction ? `${line.minigame}.${line.direction}` : line.minigame;

/**
 * The word's speed lanes over `range`: its slots, and one row per game and
 * direction it was ever answered in, most answers first, so no row moves or
 * goes when the range changes (a game not played in the range keeps its
 * row, empty). The weak spot is `whereLines`' over the range's answers.
 */
export function wordSpeed(
  roundsNewestFirst: readonly StatsAnswer[],
  range: SpeedRange,
  now: Date,
): { slots: SpeedSlots; games: SpeedGame[] } {
  const first = roundsNewestFirst.at(-1)?.at ?? now;
  const slots = speedSlots(range, first, now);
  const slotOf = (r: StatsAnswer) =>
    slots.count -
    1 -
    Math.floor((now.getTime() - r.at.getTime()) / slots.slotMs);
  const inRange = roundsNewestFirst.filter((r) => slotOf(r) >= 0);
  const shown = whereLines(inRange);
  const weak = shown.weak && gameKey(shown.weak);

  const games = whereLines(roundsNewestFirst).lines.map((line) => {
    const key = gameKey(line);
    const rounds = inRange.filter((r) => gameKey(r) === key);
    // React Native's Hermes has no `Map.groupBy`: a loop instead.
    const bySlot = new Map<number, StatsAnswer[]>();

    for (const r of rounds) {
      const slot = bySlot.get(slotOf(r));

      if (slot) {
        slot.push(r);
      } else {
        bySlot.set(slotOf(r), [r]);
      }
    }

    return {
      minigame: line.minigame,
      direction: line.direction,
      right: rounds.filter((r) => r.outcome === "correct").length,
      total: rounds.length,
      weak: key === weak,
      typicalMs: typicalMs(rounds),
      slots: Array.from({ length: slots.count }, (_, i) => {
        const slot = bySlot.get(i) ?? [];

        return {
          typicalMs: typicalMs(slot),
          misses: slot.filter((r) => r.outcome !== "correct").length,
        };
      }),
    };
  });

  return { slots, games };
}

/**
 * An opened Wordbook row's BY GAME speed lanes: the word's games over ALL
 * TIME as of `at`, and the first day under their charts, which the section
 * head spans to today.
 */
export type WordLanes = {
  at: Date;
  firstDay: Date;
  games: SpeedGame[];
};

/** The word's ALL TIME speed lanes (`wordSpeed`) for its opened Wordbook row. */
export function wordLanes(
  roundsNewestFirst: readonly StatsAnswer[],
  now: Date,
): WordLanes {
  const { slots, games } = wordSpeed(roundsNewestFirst, "all", now);

  return {
    at: now,
    firstDay: slots.firstDay,
    games,
  };
}
