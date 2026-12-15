/**
 * The word mix (#771): the words Listening and Typing race (with WORDS) and
 * Wordbies (#785) draw from for a signed-in player, in place of the
 * difficulty's tier list. WORDS FROM sets the Wordbook's share; the rest are
 * words the account never answered.
 */
import { MAX_TIER, WORD_MIX } from "../../../config/game.ts";
import type {
  GroupedEntry,
  WordbookGroups,
} from "../../../features/wordbook/wordbook.ts";
import { shuffle } from "../../../lib/random.ts";
import { askableWords, wordsUpToTier } from "../../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import type { Difficulty, WordMixChoice, WordsFrom } from "../../types.ts";

const askableById = (pack: LanguagePack) =>
  new Map(askableWords(pack).map((w) => [w.id, w]));

/**
 * Up to `WORD_MIX.size` words: the Wordbook share (`wordsFrom` percent) from
 * `book`, the account's Wordbook item ids lowest recall chance first, any
 * tier or, with `capBookTier`, only the difficulty's tiers; the new share
 * shuffled from the difficulty's tiers, never answered. A side that runs
 * short is filled from the other.
 */
export function wordMix(
  pack: LanguagePack,
  difficulty: Difficulty,
  { book, wordsFrom, capBookTier = false }: WordMixChoice,
  random: () => number = Math.random,
): WordItem[] {
  const answered = new Set(book);
  const fresh = shuffle(
    wordsUpToTier(pack, MAX_TIER[difficulty]).filter(
      (w) => !answered.has(w.id),
    ),
    random,
  );

  const known = askableById(pack);
  const own = book
    .flatMap((id) => known.get(id) ?? [])
    .filter((w) => !capBookTier || w.tier <= MAX_TIER[difficulty]);
  // Each side fills the other's gap.
  const share = Math.round((WORD_MIX.size * wordsFrom) / 100);
  const fromBook = Math.min(
    own.length,
    Math.max(share, WORD_MIX.size - fresh.length),
  );

  return [
    ...own.slice(0, fromBook),
    ...fresh.slice(0, WORD_MIX.size - fromBook),
  ];
}

/**
 * The Wordbook's item ids lowest recall chance first: DUE by its recall
 * chance (ADR 0028), then every other label by when FSRS schedules its
 * soonest card, the sooner due the lower its chance now. Ties by item id.
 */
export function recallOrder(groups: WordbookGroups["groups"]): string[] {
  const due = groups.due.toSorted(
    (a, b) => recallOf(a) - recallOf(b) || a.itemId.localeCompare(b.itemId),
  );
  const rest = [...groups.learning, ...groups.new, ...groups.solid].toSorted(
    (a, b) =>
      a.nextDue.getTime() - b.nextDue.getTime() ||
      a.itemId.localeCompare(b.itemId),
  );

  return [...due, ...rest].map((e) => e.itemId);
}

const recallOf = (e: GroupedEntry) =>
  e.label.label === "due" ? e.label.recall : 1;

/** WORDS FROM before the player first moves it: ALL NEW under `WORD_MIX.halfFrom` Wordbook words the pack asks, HALF from then. */
export const firstWordsFrom = (
  pack: LanguagePack,
  book: readonly string[],
): WordsFrom => {
  const known = askableById(pack);

  return book.filter((id) => known.has(id)).length < WORD_MIX.halfFrom ? 0 : 50;
};

/** The words a game draws its rounds from: the word mix for a WORDS FROM choice, else the difficulty's tier list as before. */
export const drawWords = (
  pack: LanguagePack,
  difficulty: Difficulty,
  mix: WordMixChoice | undefined,
): WordItem[] =>
  mix
    ? wordMix(pack, difficulty, mix)
    : wordsUpToTier(pack, MAX_TIER[difficulty]);
