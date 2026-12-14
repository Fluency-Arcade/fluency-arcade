import { DIRECTIONS, SETTING_KEYS } from "@fluency-arcade/core/config/game";
import type { Direction } from "@fluency-arcade/core/game/types";
import { useSyncExternalStore } from "react";

import { storedSetting } from "../../lib/storedSetting";

/**
 * Study mode's direction, remembered in this browser (ADR 0011) apart from
 * the minigames' own: a first visit studies target → base, the target word
 * on the front, as board St58ADesk shows.
 */
export const studyDirection = storedSetting<Direction>(
  SETTING_KEYS.studyDirection,
  DIRECTIONS,
  "toBase",
);

const unknown = () => null;

/** The remembered direction, or null on the server and while hydrating, which has no browser storage: the hub's STUDY card then shows no count. */
export const useKnownStudyDirection = (): Direction | null =>
  useSyncExternalStore(studyDirection.subscribe, studyDirection.read, unknown);
