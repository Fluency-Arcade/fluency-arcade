import { FLASHCARDS_ID } from "../../config/game.ts";
import { MINIGAME_PROMPT_KINDS } from "../../game/minigames/shared/ids.ts";
import type { PromptKind } from "../../game/types.ts";
import { packItems } from "../../packs/index.ts";
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack } from "../../packs/types.ts";

/** A Wordbook tab's game filter: every game, one minigame (Word Strike covers both directions), or study mode's flashcards. */
export const GAMES = [
  "all",
  "word-strike",
  "gap",
  "match",
  "typing",
  "flashcards",
] as const;
export type GameFilter = (typeof GAMES)[number];

export const GAME_MINIGAME = {
  "word-strike": "word-strike",
  gap: "gap-guard",
  match: "matching-pairs",
  typing: "typing-race",
} as const;

/** The prompt kinds each game asks; flashcards ask Word Strike's, so they share its cards. */
const GAME_KINDS: Record<Exclude<GameFilter, "all">, readonly PromptKind[]> = {
  "word-strike": MINIGAME_PROMPT_KINDS["word-strike"],
  gap: MINIGAME_PROMPT_KINDS["gap-guard"],
  match: MINIGAME_PROMPT_KINDS["matching-pairs"],
  typing: MINIGAME_PROMPT_KINDS["typing-race"],
  [FLASHCARDS_ID]: MINIGAME_PROMPT_KINDS["word-strike"],
};

/** Whether a prompt kind belongs to the game. */
const inGame = (kind: PromptKind, game: Exclude<GameFilter, "all">): boolean =>
  GAME_KINDS[game].includes(kind);

/** The MISSED tab's When filter: every miss, or only items last missed in the past 7 or 30 days. */
type WhenFilter = "all" | "7" | "30";

/**
 * The MISSED tab's RUN filter: every item, or only items on a run of at least
 * 2 or 3 misses in a row in some prompt kind.
 */
type RunFilter = "any" | "2" | "3";

/** The search box and the Game, Difficulty, Topic, When and RUN filters; unset unless this browser remembers them for the tab. */
export type WordbookFilters = {
  text: string;
  game: GameFilter;
  tier: "all" | number;
  topic: "all" | Topic;
  when: WhenFilter;
  run: RunFilter;
};

export const NO_FILTERS: WordbookFilters = {
  text: "",
  game: "all",
  tier: "all",
  topic: "all",
  when: "all",
  run: "any",
};

/** Local midnight at the start of the day `days` ago, so "7 days" is today and the six days before it. */
const whenSince = (days: number, now: Date): Date =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

/** The tiers a pack has, easiest first: the Difficulty filter's choices. */
export const packTiers = (pack: LanguagePack): number[] =>
  [...new Set(packItems(pack).map((i) => i.tier))].sort((a, b) => a - b);

/** What a row is searched and filtered by, read from the pack. */
export type ItemFacts = {
  tier: number;
  /** The target word and every accepted answer or meaning. */
  words: string[];
  /** The word's topics; none for an untagged word and for every other kind of item. */
  topics: readonly Topic[];
};

/** Whether the search box or a filter is narrowing the list. */
export const isFiltering = (f: WordbookFilters): boolean =>
  f.text.trim() !== "" ||
  f.game !== "all" ||
  f.tier !== "all" ||
  f.topic !== "all" ||
  f.when !== "all" ||
  f.run !== "any";

/** How many filter groups are on (FILTER's count); the search isn't one. */
export const filtersOn = (f: WordbookFilters): number =>
  [
    f.game !== "all",
    f.tier !== "all",
    f.topic !== "all",
    f.when !== "all",
    f.run !== "any",
  ].filter(Boolean).length;

/**
 * An item's longest run (misses in a row) in the game: each prompt kind
 * counts on its own, so two Word Strike directions never add up.
 */
export const longestRun = (
  kinds: readonly { kind: PromptKind; run: number }[],
  game: GameFilter,
): number =>
  Math.max(
    0,
    ...kinds
      .filter((k) => game === "all" || inGame(k.kind, game))
      .map((k) => k.run),
  );

/** Whether an entry has history in the game: for Flashcards, whether it was studied there. */
const playedIn = (
  e: { kinds: { kind: PromptKind }[]; studied?: boolean },
  game: Exclude<GameFilter, "all">,
): boolean =>
  game === FLASHCARDS_ID
    ? e.studied === true
    : e.kinds.some((k) => inGame(k.kind, game));

/**
 * Lower case with accents taken off Latin letters only, so "cafe" finds
 * "café" but kana keep their voicing marks (が is not か).
 */
export const fold = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .toLocaleLowerCase();

/**
 * The entries that match the search and the filters, in their order. An
 * entry stays when its item has history in the chosen game (for Flashcards,
 * was `studied` there, since they share Word Strike's kinds), sits in the
 * chosen difficulty (tier), is a word tagged with the chosen topic, was last missed within the When window, is on a
 * run at least as long as RUN in the chosen game, and any of its words
 * contains the search text.
 */
export function filterEntries<
  E extends {
    itemId: string;
    kinds: { kind: PromptKind; run: number }[];
    lastMissedAt: Date | null;
    /** Whether the item was rated on a flashcard. */
    studied?: boolean;
  },
>(
  entries: E[],
  f: WordbookFilters,
  facts: (itemId: string) => ItemFacts | undefined,
  now: Date = new Date(),
): E[] {
  const needle = fold(f.text.trim());
  const since = f.when === "all" ? null : whenSince(Number(f.when), now);

  return entries.filter((e) => {
    const item = facts(e.itemId);

    if (!item) {
      return false;
    }

    if (since && !(e.lastMissedAt && e.lastMissedAt >= since)) {
      return false;
    }

    if (f.tier !== "all" && item.tier !== f.tier) {
      return false;
    }

    if (f.topic !== "all" && !item.topics.includes(f.topic)) {
      return false;
    }

    const game = f.game;

    if (game !== "all" && !playedIn(e, game)) {
      return false;
    }

    if (f.run !== "any" && longestRun(e.kinds, game) < Number(f.run)) {
      return false;
    }

    return needle === "" || item.words.some((w) => fold(w).includes(needle));
  });
}

/** The ids that are also in `only`, in their order. */
export const keepOnly = (
  ids: readonly string[],
  only: readonly string[],
): string[] => {
  const keep = new Set(only);

  return ids.filter((id) => keep.has(id));
};

/** Every prompt kind an item can be missed in. */
export const MISSED_KINDS = [
  "toTarget",
  "toBase",
  "gap",
  "matchToTarget",
  "matchToBase",
  "typing",
] as const satisfies readonly PromptKind[];
