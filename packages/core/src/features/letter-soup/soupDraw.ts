/**
 * Letter soup's draw (#1290): the words of each bowl, from sets of words
 * the run is handed (the word mix, or TODAY'S BOWL's tiers). Takes a random
 * function, so a seed deals the same bowls; relative imports keep it
 * loadable by `node --test`.
 */
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import { buildRound } from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import { type Difficulty, mainMeaning } from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { fillLetters, makePot } from "./soupGrid.ts";
import type { Bowl } from "./soupRun.ts";
import { potWords, type SoupWord } from "./soupWords.ts";

/** Sets drawn in a row for one bowl before it is dealt as it stands: more than any pack needs. */
const SET_TRIES = 6;

/**
 * Whether a word can't share a bowl with another: the same letters, one's
 * letters inside the other's (the shorter would read twice), or the same
 * clue.
 */
export function clashes(a: SoupWord, b: SoupWord): boolean {
  const [x, y] = [a.letters.join(""), b.letters.join("")];

  return (
    x.includes(y) ||
    y.includes(x) ||
    mainMeaning(a.item) === mainMeaning(b.item)
  );
}

/**
 * A run's draw. `more` gives the next set of words, less the ones already
 * drawn (`leftOut`, by item id), and none once every word has been: they
 * then all come back. Each set is shuffled, and each bowl takes the next
 * words that fit the difficulty's pot and don't clash; a word passed over
 * leads the next bowl. A bowl is dealt as its pot (`makePot`) with each
 * word's Word Strike round, asked to the target language.
 */
export function startSoupDraw(
  pack: LanguagePack,
  difficulty: Difficulty,
  more: (leftOut: ReadonlySet<string>) => readonly WordItem[],
  random: () => number = Math.random,
): { next: () => Bowl } {
  const { side, words: count, diagonal } = LETTER_SOUP.pots[difficulty];
  const fill = fillLetters(pack);
  let drawn = new Set<string>();
  let waiting: SoupWord[] = [];

  const nextSet = () => {
    let items = more(drawn);

    if (items.length === 0) {
      drawn = new Set();
      items = more(drawn);
    }

    for (const item of items) {
      drawn.add(item.id);
    }

    return potWords(pack, shuffle(items, random), side);
  };

  const nextWords = () => {
    const bowl: SoupWord[] = [];
    const passed: SoupWord[] = [];

    for (let sets = 0; bowl.length < count && sets <= SET_TRIES;) {
      const word = waiting.shift();

      if (!word) {
        waiting = nextSet();
        sets++;
      } else if (bowl.some((b) => clashes(b, word))) {
        passed.push(word);
      } else {
        bowl.push(word);
      }
    }

    waiting = [...passed, ...waiting];

    if (bowl.length === 0) {
      throw new Error("startSoupDraw has no word a pot can hide");
    }

    return bowl;
  };

  return {
    next: () => {
      const words = nextWords();

      return {
        pot: makePot(words, { side, diagonal, fill }, random),
        rounds: words.map((w) =>
          buildRound(pack, { direction: "toTarget", difficulty }, w.item),
        ),
      };
    },
  };
}
