import {
  SETTING_KEYS,
  WORD_MIX_MINIGAMES,
  WORDS_FROM,
} from "@fluency-arcade/core/config/game";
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

/** WORDS FROM, kept in this browser (ADR 0011) for every game it applies to. */
const wordsFromSetting = storedSetting(SETTING_KEYS.wordsFrom, STORED, "unset");

const stepOf = (stored: string): WordsFrom | undefined =>
  WORDS_FROM.find((step) => String(step) === stored);

/** Whether WORDS FROM applies to the minigame: it draws pack words by difficulty. */
export const usesWordMix = (minigameId: string): boolean =>
  WORD_MIX_MINIGAMES.some((id) => id === minigameId);

/** A signed-in player's WORDS FROM and the Wordbook its word mix draws on. */
export interface WordsFromState {
  value: WordsFrom;
  set: (step: WordsFrom) => void;
  /** The Wordbook is still loading: PLAY waits for it. */
  waiting: boolean;
  /** What a game's word mix is drawn from; undefined while loading or when the read failed, so the game draws the tier list. */
  mix: WordMixChoice | undefined;
}

/**
 * WORDS FROM for the Single player area, with the account's Wordbook read
 * through TanStack Query as the area opens. Before the player first moves
 * it, it follows the Wordbook's size (`firstWordsFrom`), ALL NEW while that
 * is loading. Null for a guest, who has no Wordbook.
 */
export function useWordsFrom(
  packId: string,
  content: LanguagePack | null,
  signedIn: boolean,
): WordsFromState | null {
  const stored = wordsFromSetting.useValue();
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
    set: (step) => wordsFromSetting.set(String(step)),
    waiting: isPending,
    mix: book ? { book, wordsFrom: value } : undefined,
  };
}
