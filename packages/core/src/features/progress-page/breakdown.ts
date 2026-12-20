/**
 * The Progress page's breakdown table (#605): the charts' figures for each
 * game, difficulty, prompt kind or offered topic (#1003), worked out on read with the same series
 * as the page's charts (`progressSeries`); nothing is stored.
 */
import { DIFFICULTIES, MAX_TIER } from "../../config/game.ts";
import type { TimedAnswerRow } from "../../game/fsrs/dueCards.ts";
import type { RoundMinigameId } from "../../game/minigames/shared/ids.ts";
import {
  offeredTopics,
  topicWords,
} from "../../game/minigames/shared/topicWords.ts";
import type { Difficulty } from "../../game/types.ts";
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";
import {
  FOCUS_KINDS,
  type FocusKind,
  focusKindOf,
} from "../wordbook/focusKinds.ts";
import type { Label } from "../wordbook/itemLabel.ts";
import { labelTimeline } from "../wordbook/wordbookLabels.ts";
import {
  type ProgressSeries,
  progressSeries,
  type ProgressWindow,
  weekChange,
} from "./progressSeries.ts";

/** A round with the minigame it was played in (its duel's). */
export type GameAnswerRow = TimedAnswerRow & { game: string };

/** The table's switch: GAME first, TOPIC only in a pack that offers topics (`breakdownsOf`). */
export const BREAKDOWNS = ["game", "difficulty", "prompt", "topic"] as const;
export type Breakdown = (typeof BREAKDOWNS)[number];

/** The switches a pack with these offered topics shows: TOPIC only when there is one. */
export const breakdownsOf = (topics: readonly Topic[]): Breakdown[] =>
  BREAKDOWNS.filter((b) => b !== "topic" || topics.length > 0);

/** Each topic the TOPIC setting offers with words (`offeredTopics`), in its order, with the ids of its askable words. */
export const breakdownTopics = (pack: LanguagePack): Map<Topic, Set<string>> =>
  new Map(
    offeredTopics(pack, "words").map((topic) => [
      topic,
      new Set(topicWords(pack, topic).map((w) => w.id)),
    ]),
  );

/** What the rows need to know of the pack's items: an item's tier, and the offered topics' words (`breakdownTopics`). */
export interface BreakdownItems {
  tierOf: (itemId: string) => number | undefined;
  topics: ReadonlyMap<Topic, ReadonlySet<string>>;
}

/** The GAME rows, in the minigame registry's order; Typing race never counts. */
const BREAKDOWN_GAMES = [
  "word-strike",
  "gap-guard",
  "multiple-choice",
  "listening",
  "sentence-building",
  "matching-pairs",
] as const satisfies readonly RoundMinigameId[];

type BreakdownGame = (typeof BREAKDOWN_GAMES)[number];

/** Which row: a game, a difficulty (the item's tier), a prompt kind as players see it or a topic. */
export type RowKey =
  | { by: "game"; key: BreakdownGame }
  | { by: "difficulty"; key: Difficulty }
  | { by: "prompt"; key: FocusKind }
  | { by: "topic"; key: Topic };

/** One row of the table. */
export type BreakdownRow = RowKey & {
  /** Null when never played: NOT PLAYED YET. */
  series: ProgressSeries | null;
  /** This week's changes; null in the row's first week, or never played. */
  week: ReturnType<typeof weekChange> | null;
  /** A topic row's words in the pack, played or not, that its SOLID is out of; null on other rows. */
  words: number | null;
};

type LabelsAt = (at: Date) => ReadonlyMap<string, Label>;

/** Only the labels of the items `keep` says. */
const only =
  (labelsAt: LabelsAt, keep: (itemId: string, at: Date) => boolean): LabelsAt =>
  (at) =>
    new Map([...labelsAt(at)].filter(([id]) => keep(id, at)));

/** A row from its rounds and its items' labels at any moment. */
function rowOf(
  key: RowKey,
  rows: readonly TimedAnswerRow[],
  labelsAt: LabelsAt,
  window: ProgressWindow,
  now: Date,
  words: number | null,
): BreakdownRow {
  const series = progressSeries(rows, labelsAt, window, now);

  return {
    ...key,
    series: series.since ? series : null,
    week: series.firstWeek ? null : weekChange(rows, labelsAt, now),
    words,
  };
}

/** A game's rows: an item counts, by its label from every game, from its first round in the game. */
function gameRow(
  game: BreakdownGame,
  rows: readonly GameAnswerRow[],
  labelsAt: LabelsAt,
) {
  const mine = rows.filter((r) => r.game === game);
  const firstAt = new Map<string, number>();

  for (const r of mine) {
    firstAt.set(
      r.itemId,
      Math.min(r.at.getTime(), firstAt.get(r.itemId) ?? Infinity),
    );
  }

  return {
    rows: mine,
    labelsAt: only(
      labelsAt,
      (id, at) => (firstAt.get(id) ?? Infinity) <= at.getTime(),
    ),
  };
}

/**
 * Each card's label, one card counted as one item would be: keyed by prompt
 * kind and item, so an item SOLID one way and not another counts once.
 */
function cardLabels(rows: readonly TimedAnswerRow[]): LabelsAt {
  const byKind = [...Map.groupBy(rows, (r) => r.promptKind)].map(
    ([kind, answers]) => [kind, labelTimeline(answers)] as const,
  );

  return (at) =>
    new Map(
      byKind.flatMap(([kind, labels]) =>
        [...labels(at)].map(([id, label]) => [`${kind}:${id}`, label] as const),
      ),
    );
}

/** The table's rows for `by`, in order, every one always shown; TOPIC's are the offered `topics`. */
export function rowKeys(by: Breakdown, topics: readonly Topic[]): RowKey[] {
  switch (by) {
    case "game":
      return BREAKDOWN_GAMES.map((key) => ({ by, key }));
    case "difficulty":
      return DIFFICULTIES.map((key) => ({ by, key }));
    case "prompt":
      return FOCUS_KINDS.map((key) => ({ by, key }));
    case "topic":
      return topics.map((key) => ({ by, key }));
  }
}

/** The table's rows for `by`, every one present, from an account's rounds in one pack. */
export function breakdownRows(
  by: Breakdown,
  rows: readonly GameAnswerRow[],
  { tierOf, topics }: BreakdownItems,
  window: ProgressWindow,
  now: Date,
): BreakdownRow[] {
  const labelsAt = labelTimeline(rows);
  const within = (ids: (itemId: string) => boolean) => ({
    rows: rows.filter((r) => ids(r.itemId)),
    labelsAt: only(labelsAt, ids),
  });
  const subset = (k: RowKey) => {
    switch (k.by) {
      case "game":
        return gameRow(k.key, rows, labelsAt);

      case "difficulty":
        return within((id) => tierOf(id) === MAX_TIER[k.key]);

      case "prompt": {
        const mine = rows.filter((r) => focusKindOf(r.promptKind) === k.key);

        return { rows: mine, labelsAt: cardLabels(mine) };
      }

      // Like DIFFICULTY, every round of the topic's words, a word in two topics in both.
      case "topic":
        return within((id) => topics.get(k.key)?.has(id) === true);
    }
  };

  return rowKeys(by, [...topics.keys()]).map((k) => {
    const s = subset(k);
    const words = k.by === "topic" ? (topics.get(k.key)?.size ?? 0) : null;

    return rowOf(k, s.rows, s.labelsAt, window, now, words);
  });
}
