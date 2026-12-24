import { ANSWER_BY, SETTING_KEYS } from "@fluency-arcade/core/config/game";
import {
  answerBy,
  answerBySteps,
} from "@fluency-arcade/core/features/arcade/answerBy";
import {
  type ArcadeGame,
  gameSettingKey,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { AnswerBy } from "@fluency-arcade/core/game/types";

import { storedSetting } from "@/lib/storedSetting";

/** The arcade games with an ANSWER BY chip (#839): Avalanche run is typed only, Ticket office and Dance-off are answered by their difficulty (#1248, #1250), and Letter soup by pressing letters (#1290). */
export type AnswerGame = Exclude<
  ArcadeGame,
  "typing-race" | "numbers" | "listening" | "letter-soup"
>;

const answerBySetting = (game: AnswerGame) =>
  storedSetting<AnswerBy>(
    gameSettingKey(SETTING_KEYS.answerBy, game),
    ANSWER_BY,
    "type",
  );

/** Each game's ANSWER BY, remembered in this browser (ADR 0011); TYPE on a first visit. */
const ANSWER_BY_SETTINGS = {
  wordbies: answerBySetting("wordbies"),
} satisfies Record<AnswerGame, unknown>;

/**
 * A game's ANSWER BY (#839): the steps its chip offers and the one it
 * plays, the remembered one where offered, else TYPE.
 */
export function useAnswerBy(game: AnswerGame) {
  const setting = ANSWER_BY_SETTINGS[game];

  return {
    value: answerBy(game, setting.useValue()),
    steps: answerBySteps(game),
    set: setting.set,
  };
}
