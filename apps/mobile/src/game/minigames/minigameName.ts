import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { useTranslations } from "use-intl";

export type Translator = ReturnType<typeof useTranslations<never>>;

/**
 * A minigame's name in the app: the web's, Listening's Dance-off (#1118)
 * and Typing race's Avalanche run (#1187) too.
 */
export const minigameName = (t: Translator, id: MinigameId): string =>
  t(`modes.${id}`);
