/**
 * Road signs' rounds (#1318): a pack word as the sign it rides in on and
 * the four meanings picked from once it has gone, and a run's draw. Plain
 * functions with no React; relative imports keep it loadable by
 * `node --test`.
 */
import { ROAD_SIGNS } from "../../config/roadSigns.ts";
import { choiceRound } from "../../game/minigames/multiple-choice/multipleChoiceRounds.ts";
import { sameAnswer } from "../../game/minigames/shared/sameAnswer.ts";
import type { ArcadeBook, Difficulty, Round } from "../../game/types.ts";
import { withoutClarifier } from "../../lib/matching.ts";
import { drawOrder } from "../../lib/random.ts";
import { askableWords } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { arcadeWords } from "../arcade/arcadeWords.ts";

/** A word as its sign shows it: without its clarifier, as a Wordbie's tag leaves it out. */
const signText = (word: WordItem) => withoutClarifier(word.target);

/** Whether two words can't be told apart, by their signs or by their meanings. */
const alike = (pack: LanguagePack, a: WordItem, b: WordItem) =>
  signText(a) === signText(b) || sameAnswer(pack, a, b);

/**
 * A word as a sign: Multiple choice's round to the base language (its
 * meaning and three close wrong options), its prompt the sign's text. Every
 * meaning of a word with the same sign text counts as its own (German's
 * sie is she and they), so none of them is offered as a wrong option.
 * Wrong options and order by `random` (pack order, right first, when null).
 */
export function signRound(
  pack: LanguagePack,
  word: WordItem,
  random: (() => number) | null,
): Round {
  const text = signText(word);
  const meanings = askableWords(pack)
    .filter((w) => signText(w) === text)
    .flatMap((w) => w.base);
  const round = choiceRound(pack, word, "toBase", random, () => true, [
    ...new Set([...word.base, ...meanings]),
  ]);

  return { ...round, prompt: { ...round.prompt, text } };
}

/** The pack's first word as a sign: the same on every HOW TO PLAY and Learn page. */
export const sampleSign = (pack: LanguagePack): Round =>
  signRound(pack, askableWords(pack)[0], null);

/**
 * A Road signs run's draw: the arcade's word mix (`arcadeWords`: an
 * account's Wordbook words first, a guest's tier 1) in a shuffled order
 * with none back until all are dealt. Each deal is a round's signs in the
 * order they pass: one, or HARD's two, which never share a meaning or a
 * sign (`alike`), so each answer belongs to one of them only.
 */
export function startSignDraw(
  pack: LanguagePack,
  difficulty: Difficulty,
  arcade: ArcadeBook,
  random: () => number = Math.random,
): { next: () => Round[] } {
  const pool = arcadeWords(pack, arcade, new Set(), random);
  const draw = drawOrder(pool);
  // A word that can't follow the round's first sign is dealt in the next round instead.
  const other = (first: WordItem): WordItem => {
    const skipped: WordItem[] = [];
    let word = draw.next();

    while (
      skipped.length < pool.length &&
      (word === first || alike(pack, first, word))
    ) {
      skipped.push(word);
      word = draw.next();
    }

    draw.putBack(skipped);

    return word;
  };

  return {
    next: () => {
      const first = draw.next();
      const words =
        ROAD_SIGNS.signs[difficulty] === 1 ? [first] : [first, other(first)];

      return words.map((word) => signRound(pack, word, random));
    },
  };
}
