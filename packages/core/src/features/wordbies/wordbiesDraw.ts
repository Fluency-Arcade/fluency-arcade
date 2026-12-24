/**
 * Wordbies' draw (#785): Word Strike's rounds, from the arcade's words
 * (#1247). Relative imports keep it loadable by `node --test`.
 */
import { WORDBIES } from "../../config/game.ts";
import { withWordChoices } from "../../game/minigames/multiple-choice/multipleChoiceRounds.ts";
import {
  startCardDraw,
  wordStrikeRules,
} from "../../game/minigames/word-strike/wordStrikeRounds.ts";
import type { MinigameOptions, Round, RoundDraw } from "../../game/types.ts";
import { findItem } from "../../packs/index.ts";
import type { LanguagePack } from "../../packs/types.ts";
import { arcadeWords } from "../arcade/arcadeWords.ts";

/** A Wordbies run's draw: Word Strike's, and what changes as each wave sets off. */
export interface WordbiesDraw extends RoundDraw {
  /** The run is on `wave` (told again at every beat): every `WORDBIES.wavesPerSet` waves, the next set of arcade words. */
  atWave: (wave: number) => void;
}

/**
 * Word Strike's draw for a Wordbies run. With `opts.arcade`, one set of
 * arcade words lasts `WORDBIES.wavesPerSet` waves, then the next is drawn
 * without the words the run has dealt, until none are left and they all
 * come back. Without it (no arcade), the tier list's draw carries on.
 * With PICK (#839) each Wordbie carries four answers to pick from.
 */
export function startWordbiesDraw(
  pack: LanguagePack,
  opts: MinigameOptions,
): WordbiesDraw {
  const { arcade } = opts;
  let dealtIds = new Set<string>();
  let missed: readonly string[] = [];
  // Which set of `WORDBIES.wavesPerSet` waves is dealing, from 0.
  let setOfWaves = 0;
  const nextSet = () => {
    if (!arcade) {
      return wordStrikeRules.startDraw(pack, opts);
    }

    let words = arcadeWords(pack, arcade, dealtIds);

    if (words.length === 0) {
      dealtIds = new Set();
      words = arcadeWords(pack, arcade);
    }

    const set = startCardDraw(pack, opts, words);

    set.workIn(missed);

    return set;
  };
  let draw = nextSet();
  const dealt = (round: Round): Round => {
    const word = findItem(pack, round.itemId);

    dealtIds.add(round.itemId);

    return opts.answerBy === "pick" && word?.kind === "word"
      ? withWordChoices(pack, word, round, opts.direction)
      : round;
  };

  return {
    next: () => dealt(draw.next()),
    workIn: (itemIds) => {
      missed = itemIds;
      draw.workIn(itemIds);
    },
    atWave: (wave) => {
      const set = Math.floor((wave - 1) / WORDBIES.wavesPerSet);

      if (arcade && set !== setOfWaves) {
        setOfWaves = set;
        draw = nextSet();
      }
    },
  };
}
