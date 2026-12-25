import {
  LETTER_SOUP_ID,
  RED_PEN_ID,
  ROAD_SIGNS_ID,
  WORDBIES_ID,
} from "../../config/game.ts";
import { HAS_CONTENT } from "../../game/minigames/shared/content.ts";
import type { MinigameId } from "../../game/minigames/shared/ids.ts";
import type { LanguagePack } from "../../packs/types.ts";
import { speaksLanguage, type VoiceLike } from "../sound/voices.ts";

/**
 * The games on the ARCADE page (#823), in its order: Wordbies, the three
 * minigames played as arcade games, then Letter soup (#1290), Red pen
 * (#1308) and Road signs (#1318). Each is a
 * card of its own, as equals; the practice games are played from practice,
 * Daily and story mode instead (ADR 0031).
 */
export const ARCADE_GAMES = [
  "wordbies",
  "typing-race",
  "listening",
  "numbers",
  "letter-soup",
  "red-pen",
  "road-signs",
] as const satisfies readonly (
  | typeof WORDBIES_ID
  | typeof LETTER_SOUP_ID
  | typeof RED_PEN_ID
  | typeof ROAD_SIGNS_ID
  | MinigameId
)[];

export type ArcadeGame = (typeof ARCADE_GAMES)[number];

/**
 * The minigames on the ARCADE page a pack can deal, in the page's order:
 * Wordbies, Letter soup, Red pen and Road signs left out, as their runs are
 * kept as Word Strike and Gap Guard duels.
 */
export const arcadeMinigamesDealt = (pack: LanguagePack): MinigameId[] =>
  ARCADE_GAMES.filter(
    (game) =>
      game !== WORDBIES_ID &&
      game !== LETTER_SOUP_ID &&
      game !== RED_PEN_ID &&
      game !== ROAD_SIGNS_ID,
  ).filter((game) => HAS_CONTENT[game](pack));

/**
 * Where a game keeps its own value of a setting every game once shared
 * (the difficulty): the shared key with the game's id after it.
 */
export const gameSettingKey = (key: string, game: ArcadeGame): string =>
  `${key}:${game}`;

/**
 * A game's value of a setting: its own once the player has changed it
 * there, else the shared value it starts from (#823).
 */
export function ownOrShared<T extends string>(
  own: string | null,
  values: readonly T[],
  shared: T,
): T {
  return values.find((v) => v === own) ?? shared;
}

/** The value a setting's chip steps to: the next one, round from the last to the first. */
export function nextStep<T>(values: readonly T[], current: T): T {
  const next = values[(values.indexOf(current) + 1) % values.length];

  return next ?? current;
}

/** An account's best in a game in a pack, from its best scores there; 0 before its first run. */
export const arcadeBest = (
  bests: Readonly<Partial<Record<string, number>>>,
  game: ArcadeGame,
): number => bests[game] ?? 0;

/** The games whose prompts are spoken by the device's voice. */
const SPOKEN: readonly ArcadeGame[] = ["listening", "numbers"];

/** Whether a game's prompts are spoken: its card and ready screen show the headphones mark (#1036). */
export const isSpoken = (game: ArcadeGame): boolean => SPOKEN.includes(game);

/**
 * Whether a game's card is dimmed: it is spoken, and the device's voices
 * are known (`voices` is null until then) with none for the language.
 * Until they are known the card stays lit, as almost every device has one.
 */
export function voiceless(
  game: ArcadeGame,
  voices: readonly VoiceLike[] | null,
  code: string,
): boolean {
  return isSpoken(game) && voices != null && !speaksLanguage(voices, code);
}
