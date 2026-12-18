/**
 * Numbers' COUNT rounds, for the packs with counters (Korean, Japanese,
 * Chinese): a pack word with a number and its counter, "사과 3개", answered
 * with how many. Said in digits: the device voice picks the number system
 * (세 개, 一人 as ひとり, 两个).
 */
import { findItem } from "../../../packs/index.ts";
import type { Item, LanguagePack, PackMeta } from "../../../packs/types.ts";

type Counters = NonNullable<PackMeta["counters"]>;

/** A COUNT prompt: how many of a pack word, and the counter said with it. */
export interface CountPrompt {
  kind: "count";
  count: number;
  itemId: string;
  counter: string;
}

/** The most a count asks before and once rounds get harder (stage 3). */
export const COUNT_MAX = { early: 10, later: 30 };

const pick = (n: number, random: () => number) => Math.floor(random() * n);

/** One of the pack's counters, with a count from 1 to 10, or to 30 once harder. */
export function drawCount(
  counters: Counters,
  harder: boolean,
  random: () => number,
): CountPrompt {
  const { itemId, counter } =
    counters.items[pick(counters.items.length, random)];
  const max = harder ? COUNT_MAX.later : COUNT_MAX.early;

  return { kind: "count", count: 1 + pick(max, random), itemId, counter };
}

/**
 * How a count is said, the word and the count where the pack puts them:
 * "사과 3개", "猫3匹", "3个苹果". Only drawn for a pack with counters that
 * passed the pack check, so a missing list or word is a bug.
 */
export function sayCount(
  pack: LanguagePack,
  { count, itemId, counter }: CountPrompt,
): string {
  const { counters } = pack.meta;
  const item = findItem(pack, itemId);

  if (!counters || item?.kind !== "word") {
    throw new Error(`Pack ${pack.meta.id} can't count ${itemId}`);
  }

  return counters.said
    .replace("{word}", item.target)
    .replace("{count}", `${String(count)}${counter}`);
}

const PLACES = ["{word}", "{count}"];

/**
 * What is wrong with a pack's counters: `said` holds `{word}` and `{count}`
 * once each, and each entry names a word item of the pack that is still
 * asked, at most once.
 */
export function counterProblems(
  counters: Counters,
  items: readonly Item[],
): string[] {
  const words = new Map(
    items.flatMap((i) => (i.kind === "word" ? [[i.id, i] as const] : [])),
  );
  const seen = new Set<string>();
  const problems: string[] = [];

  for (const place of PLACES) {
    if (counters.said.split(place).length !== 2) {
      problems.push(`meta.json counters: said needs ${place} once`);
    }
  }

  for (const { itemId } of counters.items) {
    const word = words.get(itemId);
    const fail = (problem: string) => {
      problems.push(`meta.json counters ${itemId}: ${problem}`);
    };

    if (seen.has(itemId)) {
      fail("listed twice");
    } else if (!word) {
      fail("not a word item in this pack");
    } else if (word.retired) {
      fail("retired");
    }

    seen.add(itemId);
  }

  return problems;
}
