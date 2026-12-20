import {
  ANSWER_BY,
  ANSWER_IN,
  SETTING_KEYS,
} from "@fluency-arcade/core/config/game";
import {
  answerBy,
  answerBySteps,
} from "@fluency-arcade/core/features/arcade/answerBy";
import {
  type ArcadeGame,
  gameSettingKey,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type {
  AnswerBy,
  AnswerIn,
  MinigameOptions,
} from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { useListeningText } from "@/game/minigames/listening/useListeningText";
import { storedSetting } from "@/lib/storedSetting";

import { useGrammar, useTopic } from "./topicSetting";

/** The arcade games with an ANSWER BY chip (#839); Avalanche run is typed only. */
export type AnswerGame = Exclude<ArcadeGame, "typing-race">;

const answerBySetting = (game: AnswerGame) =>
  storedSetting<AnswerBy>(
    gameSettingKey(SETTING_KEYS.answerBy, game),
    ANSWER_BY,
    "type",
  );

/** Each game's ANSWER BY, remembered in this browser (ADR 0011); TYPE on a first visit. */
const ANSWER_BY_SETTINGS = {
  wordbies: answerBySetting("wordbies"),
  listening: answerBySetting("listening"),
  numbers: answerBySetting("numbers"),
} satisfies Record<AnswerGame, unknown>;

/**
 * A game's ANSWER BY with this text (#839): the steps its chip offers and
 * the one it plays, the remembered one where offered (BUILD is Dance-off's
 * sentences' only), else TYPE.
 */
export function useAnswerBy(game: AnswerGame, text: RaceText) {
  const setting = ANSWER_BY_SETTINGS[game];

  return {
    value: answerBy(game, text, setting.useValue()),
    steps: answerBySteps(game, text),
    set: setting.set,
  };
}

/** Dance-off's ANSWER IN (#839), remembered in this browser; the target language on a first visit. */
const answerInSetting = storedSetting<AnswerIn>(
  SETTING_KEYS.answerIn,
  ANSWER_IN,
  "target",
);

/** Dance-off's ANSWER IN: the remembered one for words; sentences are always answered in the target language. */
export function useAnswerIn(text: RaceText) {
  const value = answerInSetting.useValue();

  return {
    value: text === "words" ? value : "target",
    set: answerInSetting.set,
  };
}

/**
 * What a duel deals by besides its difficulty and direction: Dance-off's
 * WORDS or SENTENCES and TOPIC (#593) with its grammar point (#1005), and Dance-off's and Ticket office's
 * ANSWER BY and ANSWER IN (#839); none for any other minigame, which deals
 * words and is typed or answered its own way.
 */
export function useArcadeOptions(
  minigame: MinigameId,
  pack: LanguagePack,
): Pick<
  MinigameOptions,
  "text" | "answerBy" | "answerIn" | "topic" | "grammar"
> {
  const text = useListeningText(minigame, pack);
  const dance = useAnswerBy("listening", text).value;
  const ticket = useAnswerBy("numbers", "words").value;
  const answerIn = useAnswerIn(text).value;
  const topic = useTopic("listening", pack, text).played;
  const grammar = useGrammar("listening", pack).played;

  switch (minigame) {
    case "listening":
      return { text, answerBy: dance, answerIn, topic, grammar };
    case "numbers":
      return { text, answerBy: ticket };
    default:
      return { text };
  }
}
