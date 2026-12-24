/**
 * FOCUS TODAY's MIXED UP (#1212, rules from #591): the pairs of words the
 * player answers with each other, worked out from the last days of the
 * round log on read; nothing is stored.
 */
import { STUDY, WORDBOOK } from "../../config/game.ts";
import type { PromptKind } from "../../game/types.ts";
import { withoutClarifier } from "../../lib/matching.ts";
import { askablePhrases, askableWords } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { type FocusRound, focusRounds } from "./focusRounds.ts";
import { fold } from "./wordbookFilter.ts";

/** A round with the answer given, which a mix-up is read from. */
export type MixRow = FocusRound & { given: string | null };

/** Two words mixed up, in pack order, and how many times either way round. */
export type MixedPair = { itemIds: readonly [string, string]; times: number };

type Side = "target" | "base";

/** Which side of a word a prompt kind's answer is typed or picked in; null for kinds that aren't a translation. */
function answerSide(kind: PromptKind): Side | null {
  switch (kind) {
    case "toTarget":
    case "matchToTarget":
      return "target";
    case "toBase":
    case "matchToBase":
      return "base";
    case "gap":
    case "typing":
      return null;

    default: {
      const unhandled: never = kind;

      throw new Error(`Unknown prompt kind ${String(unhandled)}`);
    }
  }
}

/** A word's accepted answers on one side, folded as the Wordbook's search folds them; a meaning's bracket is optional. */
const acceptedOn = (word: WordItem, side: Side): string[] =>
  (side === "target"
    ? [
        word.target,
        ...(word.targetAlt ?? []),
        ...(word.reading ? [word.reading] : []),
      ]
    : word.base.flatMap((b) => [b, withoutClarifier(b)])
  ).map((a) => fold(a.trim()));

/** Each side's folded answers to the askable words accepting them, in pack order. */
function answerMap(pack: LanguagePack): Record<Side, Map<string, string[]>> {
  const map = {
    target: new Map<string, string[]>(),
    base: new Map<string, string[]>(),
  };

  for (const word of askableWords(pack)) {
    for (const side of ["target", "base"] as const) {
      for (const answer of new Set(acceptedOn(word, side))) {
        map[side].set(answer, [...(map[side].get(answer) ?? []), word.id]);
      }
    }
  }

  return map;
}

type Tally = MixedPair & { latest: number; key: string };

/**
 * Every pair of words mixed up at least `WORDBOOK.mixedUpTimes` times in the
 * last days: a wrong answer (not a timeout) to a word or phrase that is an
 * accepted answer of another askable word, on the side answered in,
 * ignoring case, accents and a meaning's bracket. Both ways round count
 * towards one pair; an answer several words accept counts for the first
 * other one in pack order. Most times first, then the latest, then item id.
 */
export function mixedUpPairs(
  pack: LanguagePack,
  rows: readonly MixRow[],
  now: Date,
): MixedPair[] {
  const cards = [...askableWords(pack), ...askablePhrases(pack)];
  const order = new Map(cards.map((c, i) => [c.id, i]));
  const answers = answerMap(pack);
  const tallies = new Map<string, Tally>();

  for (const row of focusRounds(rows, now)) {
    const side = answerSide(row.promptKind);
    const asked = order.get(row.itemId);

    if (
      row.outcome !== "wrong" ||
      row.given === null ||
      !side ||
      asked === undefined
    ) {
      continue;
    }

    const other = answers[side]
      .get(fold(row.given.trim()))
      ?.find((id) => id !== row.itemId);
    const at = other === undefined ? undefined : order.get(other);

    if (other === undefined || at === undefined) {
      continue;
    }

    const itemIds: [string, string] =
      asked < at ? [row.itemId, other] : [other, row.itemId];
    const key = itemIds.join("\u0000");
    const tally = tallies.get(key) ?? { itemIds, times: 0, latest: 0, key };

    tally.times += 1;
    tally.latest = Math.max(tally.latest, row.at.getTime());
    tallies.set(key, tally);
  }

  return [...tallies.values()]
    .filter((t) => t.times >= WORDBOOK.mixedUpTimes)
    .sort(
      (a, b) =>
        b.times - a.times ||
        b.latest - a.latest ||
        (a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
    )
    .map(({ itemIds, times }) => ({ itemIds, times }));
}

/** MIXED UP's deck: every mixed-up word once, worst pair first, at most a linked deck's `STUDY.missedMax`. */
export const mixedUpIds = (
  pack: LanguagePack,
  rows: readonly MixRow[],
  now: Date,
): string[] =>
  [...new Set(mixedUpPairs(pack, rows, now).flatMap((p) => p.itemIds))].slice(
    0,
    STUDY.missedMax,
  );
