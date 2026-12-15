import { createContext } from "react";

import type { SoloSettings } from "@/features/single-player/soloSettings";
import type { AnyMinigame } from "@/game/types";

import type { WordsFromState } from "./wordsFrom";

/** What the Single player area's cards get from the solo screen around them. */
export interface SoloMenu {
  /** The listed minigames the pack has content for; all of them until it has loaded. */
  minigames: AnyMinigame[];
  settings: SoloSettings;
  /** WORDS FROM and the Wordbook it draws on; null for a guest. */
  wordsFrom: WordsFromState | null;
  /** The minigame played last this visit, so its card is the active one. */
  lastId: string;
  play: (id: string) => void;
}

/** Given by `SoloScreen` around its menu. */
export const SoloMenuContext = createContext<SoloMenu | null>(null);
