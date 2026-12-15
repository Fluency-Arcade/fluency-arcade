/**
 * Wordbies' draw (#785): Word Strike's rounds, from the word mix by WORDS
 * FROM for a signed-in player. Relative imports keep it loadable by
 * `node --test`.
 */
import { withWordChoices } from "../../game/minigames/multiple-choice/multipleChoiceRounds.ts";
import { wordStrikeRules } from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import type { MinigameOptions, Round, RoundDraw } from "../../game/types.ts";
import { findItem } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";

/** A Wordbies run's draw: Word Strike's, and what changes as each wave sets off. */
export interface WordbiesDraw extends RoundDraw {
  /** A wave sets off: with a word mix, a fresh one; the tier list's draw carries on. */
  nextWave: () => void;
}

/**
 * Word Strike's draw for a Wordbies run. With `opts.mix`, each wave draws a
 * fresh word mix, so a long run keeps meeting new words, and its Wordbook
 * words come only from the difficulty's tiers, as its new words do. With
 * PICK (#839) each Wordbie carries four answers to pick from.
 */
export function startWordbiesDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): WordbiesDraw {
  const mix = opts.mix && { ...opts.mix, capBookTier: true };
  const start = () => wordStrikeRules.startDraw(pack, { ...opts, mix });
  let draw = start();
  const dealt = (round: Round): Round => {
    const word = findItem(pack, round.itemId);

    return opts.answerBy === "pick" && word?.kind === "word"
      ? withWordChoices(pack, word, round, opts.direction)
      : round;
  };

  return {
    next: () => dealt(draw.next()),
    workIn: (itemIds) => {
      draw.workIn(itemIds);
    },
    nextWave: () => {
      if (mix) {
        draw = start();
      }
    },
  };
}
