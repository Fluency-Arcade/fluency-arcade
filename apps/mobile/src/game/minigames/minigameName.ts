import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { useTranslations } from "use-intl";

type Translator = ReturnType<typeof useTranslations<never>>;

/**
 * A minigame's name in the app. The web plays Listening as Dance-off (#827),
 * but the app's Listening still picks from four, so it keeps its own name.
 */
export const minigameName = (t: Translator, id: MinigameId): string =>
  id === "listening" ? t("listening.appName") : t(`modes.${id}`);
