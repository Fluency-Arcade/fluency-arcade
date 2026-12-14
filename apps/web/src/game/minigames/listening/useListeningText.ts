import { RACE_TEXTS, SETTING_KEYS } from "@fluency-arcade/core/config/game";
import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { storedSetting } from "@/lib/storedSetting";

/** Listening's WORDS or SENTENCES, remembered in this browser apart from Typing race's (ADR 0011); WORDS on a first visit. */
export const listeningTextSetting = storedSetting<RaceText>(
  SETTING_KEYS.listeningText,
  RACE_TEXTS,
  "words",
);

/**
 * The text a solo duel deals: Listening's remembered switch where the pack
 * has sentences for it (`offered`, which shows the switch), otherwise words.
 */
export function useListeningText(minigame: MinigameId, pack: LanguagePack) {
  const chosen = listeningTextSetting.useValue();
  const offered = minigame === "listening" && hasListeningSentences(pack);
  const text: RaceText = offered ? chosen : "words";

  return { offered, text };
}
