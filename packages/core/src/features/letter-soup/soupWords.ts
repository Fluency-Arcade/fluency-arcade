/**
 * Which words Letter soup can hide in a pot (#1290): a word whose bare form
 * is one run of letters, of a length the pot takes. Plain functions, the
 * same in every app; relative imports keep it loadable by `node --test`.
 */
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import { mainMeaning } from "../../game/types.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { bareForm } from "../../lib/matching.ts";
import { askableWords } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";

/** One run of letters: no space, hyphen, apostrophe or digit. A combining mark stays on its letter. */
const LETTERS = /^\p{L}[\p{L}\p{M}]*$/u;

/** A word as a pot hides it: its item, and its bare form's letters in lower case. */
export interface SoupWord {
  item: WordItem;
  letters: string[];
}

/** A target form as the pot shows it: bare (`bareForm`), so no capital marks where a word starts. */
export const bareWord = (pack: LanguagePack, target: string): string =>
  bareForm(target, pack.matching, pack.meta.target.code);

const hideable = new WeakMap<LanguagePack, SoupWord[]>();

/**
 * The pack's askable words a pot can hide, in pack order, each split into
 * letters as a player sees them (a Hangul syllable, a kana or a Chinese
 * character is one). Built once per pack.
 */
export function hideableWords(pack: LanguagePack): SoupWord[] {
  let words = hideable.get(pack);

  if (!words) {
    words = askableWords(pack).flatMap((item) => {
      const bare = bareWord(pack, item.target);

      return LETTERS.test(bare) ? [{ item, letters: graphemes(bare) }] : [];
    });
    hideable.set(pack, words);
  }

  return words;
}

/** Each pack's words that hold a shorter one of the same meaning, by item id. */
const holders = new WeakMap<LanguagePack, Set<string>>();

/**
 * The hideable words that hold a shorter hideable word with the same main
 * meaning (부모 inside 부모님, both "parents"), by item id. A pot never
 * hides one: picking the shorter word in it would be a right answer that
 * shakes. Built once per pack.
 */
function sameMeaningHolders(pack: LanguagePack): Set<string> {
  let ids = holders.get(pack);

  if (!ids) {
    const byMeaning = new Map<string, string[]>();
    const words = hideableWords(pack).map((w) => ({
      id: w.item.id,
      meaning: mainMeaning(w.item),
      run: w.letters.join(""),
    }));

    for (const { meaning, run } of words) {
      byMeaning.set(meaning, [...(byMeaning.get(meaning) ?? []), run]);
    }

    ids = new Set(
      words
        .filter(({ meaning, run }) =>
          byMeaning
            .get(meaning)
            ?.some((other) => other !== run && run.includes(other)),
        )
        .map(({ id }) => id),
    );
    holders.set(pack, ids);
  }

  return ids;
}

/**
 * The shortest word a pot hides, in letters, worked out from the pack: 3
 * where its hideable words use few letters (an alphabet, where a 2-letter
 * word turns up by accident all over the pot), else 2.
 */
export function shortestWord(pack: LanguagePack): number {
  const letters = new Set(hideableWords(pack).flatMap((w) => w.letters));

  return letters.size < LETTER_SOUP.alphabetBelow
    ? LETTER_SOUP.alphabetMinLetters
    : LETTER_SOUP.minLetters;
}

/**
 * The words among `items` a pot of this `side` can hide, in their order:
 * hideable, from the pack's shortest word up to the pot's side, one for
 * each run of letters, and none that holds a shorter word of its own
 * meaning.
 */
export function potWords(
  pack: LanguagePack,
  items: readonly WordItem[],
  side: number,
): SoupWord[] {
  const byId = new Map(hideableWords(pack).map((w) => [w.item.id, w]));
  const min = shortestWord(pack);
  const holds = sameMeaningHolders(pack);
  const seen = new Set<string>();

  return items.flatMap((item) => {
    const word = byId.get(item.id);
    const run = word?.letters.join("");

    if (
      !word ||
      run === undefined ||
      word.letters.length < min ||
      word.letters.length > side ||
      holds.has(item.id) ||
      seen.has(run)
    ) {
      return [];
    }

    seen.add(run);

    return [word];
  });
}
