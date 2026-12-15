import type { MinigameId } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { useTranslations } from "use-intl";

type Translator = ReturnType<typeof useTranslations<never>>;

/**
 * A minigame's name in the app. The web plays Typing race as Avalanche run
 * (#828), but the app's is still plain Typing race, so it keeps its own name.
 */
export const minigameName = (t: Translator, id: MinigameId): string =>
  id === "typing-race" ? t("race.appName") : t(`modes.${id}`);
