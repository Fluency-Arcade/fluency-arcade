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

/** The minigames the mobile app plays so far, in the Single player area's order (the web app's). */
const MINIGAME_IDS = [
  "word-strike",
  "gap-guard",
  "multiple-choice",
  "sentence-building",
  "matching-pairs",
  "typing-race",
  "listening",
] as const;

export type MobileMinigameId = (typeof MINIGAME_IDS)[number];

/** The minigames played as a duel of rounds; Typing race runs its own screen. */
export type MobileRoundMinigameId = Exclude<MobileMinigameId, "typing-race">;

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

/**
 * The minigames the pack has content for; a card shows only for these.
 * Listening also needs a voice on the device that `speaks` the language.
 */
export const minigamesFor = (
  pack: LanguagePack,
  speaks: boolean,
): MobileMinigameId[] =>
  MINIGAME_IDS.filter(
    (id) => HAS_CONTENT[id](pack) && (id !== "listening" || speaks),
  );

/** The minigames with a card in the Single player list and in the MINIGAMES door's window, in that order; the rest are played from the Wordbook's practice and the daily. */
export const SINGLE_PLAYER_GAMES = [
  "typing-race",
  "listening",
] as const satisfies readonly MobileMinigameId[];

/** The Single player list's cards for the pack: those of its minigames that `minigamesFor` lets it play. */
export const singlePlayerGamesFor = (
  pack: LanguagePack,
  speaks: boolean,
): MobileMinigameId[] =>
  minigamesFor(pack, speaks).filter((id) =>
    SINGLE_PLAYER_GAMES.some((game) => game === id),
  );
