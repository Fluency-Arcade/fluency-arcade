import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { gapGuardRules } from "@fluency-arcade/core/game/minigames/gap-guard/gapGuardRounds";
import { listeningRules } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import { matchingPairsRules } from "@fluency-arcade/core/game/minigames/matching-pairs/matchingPairsRounds";
import { multipleChoiceRules } from "@fluency-arcade/core/game/minigames/multiple-choice/multipleChoiceRounds";
import { sentenceBuildingRules } from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import { HAS_CONTENT } from "@fluency-arcade/core/game/minigames/shared/content";
import { promptKindsOf } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { wordStrikeRules } from "@fluency-arcade/core/game/minigames/word-strike/wordStrikeRounds";
import type {
  Direction,
  PromptKind,
  RoundRules,
} from "@fluency-arcade/core/game/types";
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
  listening: listeningRules,
};

/**
 * The prompt kinds a phone duel reads its due and missed items in. The phone's
 * Listening still picks a word's meaning, counted under target to base, while
 * the web's types it under base to target (#804); the phone's typing ticket
 * removes this.
 */
export const phonePromptKinds = (
  id: MobileMinigameId,
  direction: Direction,
  text: RaceText,
): readonly PromptKind[] =>
  id === "listening" && text === "words"
    ? ["toBase"]
    : promptKindsOf(id, direction, text);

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
export const APP_WORD_GAMES = [
  "wordbies",
  "typing-race",
  "listening",
] as const satisfies readonly AppArcadeGame[];

export type AppWordGame = (typeof APP_WORD_GAMES)[number];

/** The word games that also play SENTENCES, each with a TOPIC of its own for them (#1005). */
export const APP_SENTENCE_GAMES = [
  "typing-race",
  "listening",
] as const satisfies readonly AppWordGame[];

export type AppSentenceGame = (typeof APP_SENTENCE_GAMES)[number];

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
