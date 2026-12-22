import {
  sampleNumberRound,
  startNumberDraw,
} from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { RoundRules } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { numberSayer } from "./sayNumber.ts";

/** Says the pack's number prompts, dates in the current year and prices in its currency. */
const sayerFor = (pack: LanguagePack) =>
  numberSayer(
    pack.meta.target.code,
    new Date().getFullYear(),
    pack.meta.currency,
  );

/**
 * Ticket office's rules, all from core, with the device's own words for
 * times, dates and prices: a fresh number prompt each round, typed in
 * digits or, with ANSWER BY on PICK (#1038), picked from four, at the
 * game's difficulty.
 */
export const numbersRules: RoundRules = {
  id: "numbers",
  sampleRound: (pack, { difficulty, answerBy }) =>
    sampleNumberRound(pack, sayerFor(pack), {
      difficulty,
      pick: answerBy === "pick",
    }),
  startDraw: (pack, { difficulty, answerBy }) =>
    startNumberDraw(pack, sayerFor(pack), {
      year: new Date().getFullYear(),
      difficulty,
      pick: answerBy === "pick",
    }),
};
