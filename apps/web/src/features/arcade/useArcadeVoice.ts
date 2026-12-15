import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { voiceless } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { getPackShell } from "@fluency-arcade/core/packs/index";

import { useChosenPackId } from "@/features/language/ChosenPack";
import { useVoices } from "@/features/sound/useVoices";

/**
 * Whether the device can say the chosen pack's language, for the ARCADE
 * page's spoken games: `off` says whether a game's card is dimmed, and
 * `language` names the language in its note. Nothing is dimmed in the
 * page's fallback, before the pack is read.
 */
export function useArcadeVoice() {
  const voices = useVoices();
  const id = useChosenPackId();
  const target = id == null ? null : getPackShell(id).meta.target;

  return {
    off: (game: ArcadeGame) =>
      target != null && voiceless(game, voices, target.code),
    language: target?.name ?? "",
  };
}
