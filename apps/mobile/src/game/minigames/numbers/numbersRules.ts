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
 * times, dates and prices: a fresh number prompt each round, played as
 * the game's difficulty sets (#1248): picked from four at EASY, else typed
 * in digits.
 */
export const numbersRules: RoundRules = {
  id: "numbers",
  sampleRound: (pack, { difficulty }) =>
    sampleNumberRound(pack, sayerFor(pack), difficulty),
  startDraw: (pack, { difficulty }) =>
    startNumberDraw(pack, sayerFor(pack), {
      year: new Date().getFullYear(),
      difficulty,
    }),
};
