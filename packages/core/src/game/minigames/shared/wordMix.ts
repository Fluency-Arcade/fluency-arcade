/**
 * The word mix (#771): the words Listening and Typing race (with WORDS) and
 * Wordbies (#785) draw from for a signed-in player, in place of the
 * difficulty's tier list. WORDS FROM sets the Wordbook's share; the rest are
 * words the account never answered.
 */
import { MAX_TIER, TOPIC_MIN_WORDS, WORD_MIX } from "../../../config/game.ts";
import type {
  GroupedEntry,
  WordbookGroups,
} from "../../../features/wordbook/wordbook.ts";
import { shuffle } from "../../../lib/random.ts";
import { askableWords } from "../../../packs/index.ts";
import type { Topic } from "../../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../../packs/types.ts";
import type { Difficulty, WordMixChoice, WordsFrom } from "../../types.ts";
import { topicWords, upToTier } from "./topicWords.ts";

const askableById = (pack: LanguagePack) =>
  new Map(askableWords(pack).map((w) => [w.id, w]));

/**
 * Up to `WORD_MIX.size` words: the Wordbook share (`wordsFrom` percent) from
 * `book`, the account's Wordbook item ids lowest recall chance first, any
 * tier or, with `capBookTier`, only the difficulty's tiers; the new share
 * shuffled from the difficulty's tiers, never answered. A side that runs
 * short is filled from the other. With a `topic` (#593) both sides are the
 * topic's words only, and a new side short at the difficulty takes the
 * topic's higher tiers too (`upToTier`).
 */
export function wordMix(
  pack: LanguagePack,
  difficulty: Difficulty,
  {
    book,
    wordsFrom,
    capBookTier = false,
    topic,
  }: WordMixChoice & { topic?: Topic },
  random: () => number = Math.random,
): WordItem[] {
  const maxTier = MAX_TIER[difficulty];
  const words = topic ? topicWords(pack, topic) : askableWords(pack);
  const known = new Map(words.map((w) => [w.id, w]));
  const own = book
    .flatMap((id) => known.get(id) ?? [])
    .filter((w) => !capBookTier || w.tier <= maxTier);
  const share = Math.round((WORD_MIX.size * wordsFrom) / 100);
  const answered = new Set(book);
  const fresh = shuffle(
    upToTier(
      words.filter((w) => !answered.has(w.id)),
      maxTier,
      topic ? WORD_MIX.size - Math.min(own.length, share) : 0,
      (w) => w.tier,
    ),
    random,
  );
  // Each side fills the other's gap.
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

/**
 * The words a game draws its rounds from: the word mix for a WORDS FROM
 * choice, else the difficulty's tier list as before. With a `topic` (#593)
 * only its words, a short tier list topped up from its higher tiers to
 * `TOPIC_MIN_WORDS`.
 */
export const drawWords = (
  pack: LanguagePack,
  difficulty: Difficulty,
  mix: WordMixChoice | undefined,
  topic?: Topic,
): WordItem[] =>
  mix
    ? wordMix(pack, difficulty, { ...mix, topic })
    : upToTier(
        topic ? topicWords(pack, topic) : askableWords(pack),
        MAX_TIER[difficulty],
        topic ? TOPIC_MIN_WORDS : 0,
        (w) => w.tier,
      );
