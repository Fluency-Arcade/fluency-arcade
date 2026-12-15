import {
  SETTING_KEYS,
  WORD_MIX_MINIGAMES,
  WORDS_FROM,
} from "@fluency-arcade/core/config/game";
import {
  type ArcadeGame,
  gameSettingKey,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import {
  firstWordsFrom,
  recallOrder,
} from "@fluency-arcade/core/game/minigames/shared/wordMix";
import type { WordMixChoice, WordsFrom } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";

import { wordbookQuery } from "@/features/wordbook/wordbookQuery";

import { storedSetting } from "../../lib/storedSetting";

/** WORDS FROM as stored: a step's percent, or `unset` until the player first moves it. */
const STORED = ["unset", ...WORDS_FROM.map(String)];

/** WORDS FROM as every game shared it before #823, kept in this browser (ADR 0011): where a game's own starts from. */
const sharedSetting = storedSetting(SETTING_KEYS.wordsFrom, STORED, "unset");

/** The games that draw a word mix: Wordbies and those in `WORD_MIX_MINIGAMES`. */
export type WordMixGame = Extract<
  ArcadeGame,
  "wordbies" | "typing-race" | "listening"
>;

const ownSetting = (game: WordMixGame) =>
  storedSetting(gameSettingKey(SETTING_KEYS.wordsFrom, game), STORED, "unset");

/** Each game's own WORDS FROM (#823), `unset` until the player first changes it there. */
const OWN = {
  wordbies: ownSetting("wordbies"),
  "typing-race": ownSetting("typing-race"),
  listening: ownSetting("listening"),
} satisfies Record<WordMixGame, unknown>;

const stepOf = (stored: string): WordsFrom | undefined =>
  WORDS_FROM.find((step) => String(step) === stored);

/** Whether WORDS FROM applies to the minigame: it draws pack words by difficulty. */
export const usesWordMix = (minigameId: string): boolean =>
  WORD_MIX_MINIGAMES.some((id) => id === minigameId);

/** A signed-in player's WORDS FROM and the Wordbook its word mix draws on. */
export interface WordsFromState {
  value: WordsFrom;
  set: (step: WordsFrom) => void;
  /** What a game's word mix is drawn from; undefined while loading or when the read failed, so the game draws the tier list. */
  mix: WordMixChoice | undefined;
  /** The Wordbook is still being read: START waits for it, or a quick START would ignore WORDS FROM. */
  waiting: boolean;
}

/**
 * A game's WORDS FROM, with the account's Wordbook read through TanStack
 * Query as the game opens. Until the player first changes it on that
 * game's ready screen it is the value every game shared, and before that
 * was ever moved it follows the Wordbook's size (`firstWordsFrom`), ALL
 * NEW while that is loading. Null for a guest, who has no Wordbook.
 */
export function useWordsFrom(
  game: WordMixGame | null,
  packId: string,
  content: LanguagePack | null,
  signedIn: boolean,
): WordsFromState | null {
  // A practice duel's game has none of its own: it reads and sets the shared value.
  const own = game ? OWN[game] : sharedSetting;
  const ownStored = own.useValue();
  const shared = sharedSetting.useValue();
  const stored = ownStored === "unset" ? shared : ownStored;
  const { data, isPending } = useQuery({
    ...wordbookQuery(packId),
    enabled: signedIn,
  });

  if (!signedIn) {
    return null;
  }

  const book = data ? recallOrder(data.book.groups) : null;
  const value =
    stepOf(stored) ?? (book && content ? firstWordsFrom(content, book) : 0);

  return {
    value,
    set: (step) => {
      own.set(String(step));
    },
    mix: book ? { book, wordsFrom: value } : undefined,
    waiting: isPending,
  };
}
