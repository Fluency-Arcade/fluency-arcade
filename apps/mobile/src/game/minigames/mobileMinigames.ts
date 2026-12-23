import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { gapGuardRules } from "@fluency-arcade/core/game/minigames/gap-guard/gapGuardRounds";
import { typedListeningRules } from "@fluency-arcade/core/game/minigames/listening/typedListeningRounds";
import { matchingPairsRules } from "@fluency-arcade/core/game/minigames/matching-pairs/matchingPairsRounds";
import { multipleChoiceRules } from "@fluency-arcade/core/game/minigames/multiple-choice/multipleChoiceRounds";
import { sentenceBuildingRules } from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { wordStrikeRules } from "@fluency-arcade/core/game/minigames/word-strike/wordStrikeRounds";
import type { RoundRules } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/** The minigames the mobile app plays so far, in the web app's registry order. */
const MINIGAME_IDS = [
  "word-strike",
  "gap-guard",
  "multiple-choice",
  "sentence-building",
  "matching-pairs",
  "typing-race",
  "listening",
  "numbers",
] as const;

export type MobileMinigameId = (typeof MINIGAME_IDS)[number];

/** The minigames played as a duel on the shared board; Typing race runs its own screen, Ticket office its scene. */
export type MobileRoundMinigameId = Exclude<
  MobileMinigameId,
  "typing-race" | "numbers"
>;

/** Each round minigame's rules, all from core: the app only draws them. */
export const MINIGAME_RULES: Record<MobileRoundMinigameId, RoundRules> = {
  "word-strike": wordStrikeRules,
  "gap-guard": gapGuardRules,
  "multiple-choice": multipleChoiceRules,
  "sentence-building": sentenceBuildingRules,
  "matching-pairs": matchingPairsRules,
  listening: typedListeningRules,
};

export const isMinigameId = (id: unknown): id is MobileMinigameId =>
  MINIGAME_IDS.some((known) => known === id);

/** The minigames whose prompts the device's voice says. */
const SPOKEN: readonly MobileMinigameId[] = ["listening", "numbers"];

/**
 * The minigames the pack has content for: a duel or an ARCADE card opens only these.
 * Listening and Ticket office also need a voice on the device that `speaks` the language.
 */
export const minigamesFor = (
  pack: LanguagePack,
  speaks: boolean,
): MobileMinigameId[] =>
  MINIGAME_IDS.filter(
    (id) => HAS_CONTENT[id](pack) && (!SPOKEN.includes(id) || speaks),
  );

/** The arcade games the app has, in the ARCADE list's order (#823). */
export const APP_ARCADE_GAMES = [
  "wordbies",
  "typing-race",
  "listening",
  "numbers",
] as const satisfies readonly ArcadeGame[];

export type AppArcadeGame = (typeof APP_ARCADE_GAMES)[number];

/** The word games, the arcade games with a TOPIC (#593, #1006). */
export type AppWordGame = Extract<
  AppArcadeGame,
  "wordbies" | "typing-race" | "listening"
>;

/** The word games that play WORDS, each with a TOPIC for them (#593); Avalanche run plays sentences only (#1218). */
export const APP_WORDS_GAMES = [
  "wordbies",
  "listening",
] as const satisfies readonly AppWordGame[];

export type AppWordsGame = (typeof APP_WORDS_GAMES)[number];

/** The word games that play SENTENCES, each with a TOPIC of its own for them (#1005). */
export const APP_SENTENCE_GAMES = [
  "typing-race",
  "listening",
] as const satisfies readonly AppWordGame[];

export type AppSentenceGame = (typeof APP_SENTENCE_GAMES)[number];

/** The arcade games with an ANSWER BY in the app so far (#1038); the others are typed only here. */
export const APP_ANSWER_GAMES = [
  "numbers",
] as const satisfies readonly AppArcadeGame[];

export type AppAnswerGame = (typeof APP_ANSWER_GAMES)[number];

/**
 * Whether a game's ARCADE card is dimmed, opening nothing: Listening or
 * Ticket office with no voice on the device that `speaks` the language, or a minigame the
 * pack has nothing for. Wordbies plays any pack's words.
 */
export const arcadeCardOff = (
  game: AppArcadeGame,
  pack: LanguagePack,
  speaks: boolean,
): boolean => game !== "wordbies" && !minigamesFor(pack, speaks).includes(game);
