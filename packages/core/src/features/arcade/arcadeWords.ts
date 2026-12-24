/**
 * The arcade's words (#1247): what a run of Wordbies, Dance-off or
 * Avalanche run deals, the same at every difficulty (Avalanche run picks
 * its sentences from the difficulty's length group, #1249). An account gets its
 * Wordbook items most due first and a few it never answered, by its word
 * level; a guest, who has no Wordbook, the pack's tier 1. Relative imports
 * keep it loadable by `node --test`.
 */
import { ARCADE_WORDS, MAX_TIER } from "../../config/game.ts";
import type {
  ArcadeBook,
  MinigameOptions,
  WordLevel,
} from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import { askableWords, itemTier, wordsUpToTier } from "../../packs/index.ts";
import type { GapPrompt, LanguagePack, WordItem } from "../../packs/types.ts";
import type { GroupedEntry, WordbookGroups } from "../wordbook/wordbook.ts";

/** How an arcade deal reads its items: the item each counts under (a sentence's tested item) and that item's tier. */
interface DealOf<T> {
  itemOf: (entry: T) => string;
  tierOf: (entry: T) => number;
}

/**
 * New items in the order they come: lowest tier first from the word
 * `level` up, then round to the tiers below it, shuffled within a tier.
 */
function freshOrder<T>(
  entries: readonly T[],
  { tierOf }: DealOf<T>,
  level: WordLevel,
  random: () => number,
): T[] {
  const tiers = [...new Set(entries.map(tierOf))].sort(
    (a, b) => Number(a < level) - Number(b < level) || a - b,
  );

  return tiers.flatMap((tier) =>
    shuffle(
      entries.filter((e) => tierOf(e) === tier),
      random,
    ),
  );
}

/**
 * An arcade run's deal from `entries` (#1247): up to `ARCADE_WORDS.book`
 * whose items are in the account's Wordbook, in its order (most due
 * first), then up to `ARCADE_WORDS.fresh` whose items it never answered
 * (`freshOrder`); the Wordbook side fills a short new side, never the
 * other way round. A guest (no Wordbook) gets every tier 1 entry, or all
 * of them in a pack with none. Entries whose items are in `leftOut` are
 * not dealt.
 */
function arcadeDeal<T>(
  all: readonly T[],
  of: DealOf<T>,
  { book, level }: ArcadeBook,
  leftOut: ReadonlySet<string>,
  random: () => number,
): T[] {
  const entries = all.filter((e) => !leftOut.has(of.itemOf(e)));

  if (book === null) {
    const tier1 = all.some((e) => of.tierOf(e) === 1);

    return entries.filter((e) => !tier1 || of.tierOf(e) === 1);
  }

  const rank = new Map(book.map((id, i) => [id, i]));
  const own = entries
    .filter((e) => rank.has(of.itemOf(e)))
    .sort(
      (a, b) => (rank.get(of.itemOf(a)) ?? 0) - (rank.get(of.itemOf(b)) ?? 0),
    );
  const fresh = freshOrder(
    entries.filter((e) => !rank.has(of.itemOf(e))),
    of,
    level,
    random,
  ).slice(0, ARCADE_WORDS.fresh);

  return [
    ...own.slice(0, ARCADE_WORDS.book + ARCADE_WORDS.fresh - fresh.length),
    ...fresh,
  ];
}

const WORDS: DealOf<WordItem> = { itemOf: (w) => w.id, tierOf: (w) => w.tier };

/** The words an arcade run deals (`arcadeDeal`), less those in `leftOut` (a Wordbies run's already dealt). */
export const arcadeWords = (
  pack: LanguagePack,
  from: ArcadeBook,
  leftOut: ReadonlySet<string> = new Set(),
  random: () => number = Math.random,
): WordItem[] => arcadeDeal(askableWords(pack), WORDS, from, leftOut, random);

/** The words a game draws its rounds from: an arcade run's (`arcadeWords`) with `arcade`, else the difficulty's tiers. */
export const drawWords = (
  pack: LanguagePack,
  { difficulty, arcade }: Pick<MinigameOptions, "difficulty" | "arcade">,
): WordItem[] =>
  arcade
    ? arcadeWords(pack, arcade)
    : wordsUpToTier(pack, MAX_TIER[difficulty]);

/**
 * The gap sentences an arcade run deals from `gaps` (Avalanche run's and
 * Dance-off's SENTENCES): `arcadeDeal` by the item each one tests, at
 * that item's tier.
 */
export const arcadeGaps = (
  pack: LanguagePack,
  gaps: readonly GapPrompt[],
  from: ArcadeBook,
  random: () => number = Math.random,
): GapPrompt[] =>
  arcadeDeal(
    gaps,
    { itemOf: (g) => g.tests, tierOf: (g) => itemTier(pack, g.tests) },
    from,
    new Set(),
    random,
  );

/**
 * The Wordbook's item ids lowest recall chance first: DUE by its recall
 * chance (ADR 0028), then every other label by when its soonest card
 * comes due, the sooner due the lower its chance now. Ties by item id.
 */
export function recallOrder(groups: WordbookGroups["groups"]): string[] {
  const due = [...groups.due].sort(
    (a, b) => recallOf(a) - recallOf(b) || a.itemId.localeCompare(b.itemId),
  );
  const rest = [...groups.learning, ...groups.new, ...groups.solid].sort(
    (a, b) =>
      a.nextDue.getTime() - b.nextDue.getTime() ||
      a.itemId.localeCompare(b.itemId),
  );

  return [...due, ...rest].map((e) => e.itemId);
}

const recallOf = (e: GroupedEntry) =>
  e.label.label === "due" ? e.label.recall : 1;
