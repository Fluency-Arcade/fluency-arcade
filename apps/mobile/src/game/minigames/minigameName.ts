import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { useTranslations } from "use-intl";

type Translator = ReturnType<typeof useTranslations<never>>;

/**
 * A minigame's name in the app. The web plays Typing race as Avalanche run
 * (#828) and Listening as Dance-off (#827), but the app's are still plain
 * Typing race and a Listening that picks from four, so they keep their own
 * names.
 */
export const minigameName = (t: Translator, id: MinigameId): string => {
  if (id === "typing-race") {
    return t("race.appName");
  }

  return id === "listening" ? t("listening.appName") : t(`modes.${id}`);
};
